const express = require('express');
const multer = require('multer');
const { getOrders, createOrder, updateOrderStatus, verifyPayment, getOrderByNumber, getOrderLogs, cancelOrder } = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validation');
const {getMyOrders,getProof}=require('../controllers/customerOrderController');
const router = express.Router();
router.use((req,res,next)=>{res.set('Cache-Control','private, no-store');next();});
router.use(authMiddleware);
router.get('/mine',roleMiddleware(['customer']),getMyOrders);
router.get('/:id/proof',getProof);

// Use memory storage for uploads, we'll forward buffers to Supabase storage
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 1 }, fileFilter(req, file, cb) { cb(null, /^image\/(jpeg|png|webp)$/.test(file.mimetype)); } });

router.get('/', roleMiddleware(['admin', 'staff']), getOrders);
// Get order logs for tracking order history
router.get('/track/:order_number/logs', getOrderLogs);
// Authenticated owner/operator lookup by order number
router.get('/track/:order_number', getOrderByNumber);
// Accept optional payment_proof file when creating an order
router.post('/', roleMiddleware(['customer']), upload.single('payment_proof'), (req, res, next) => {
  if (req.body && typeof req.body.items === 'string') {
    try {
      req.body.items = JSON.parse(req.body.items);
    } catch (e) {}
  }
  next();
}, validate('createOrder'), createOrder); // Authenticated customers only
// Authenticated cancellation with an ownership check inside the database
router.put('/:id/cancel', cancelOrder);
router.put('/:id/status', roleMiddleware(['admin', 'staff']), validate('updateOrderStatus'), updateOrderStatus);
// Admin/Staff can verify or update payment info (optional file upload)
router.put('/:id/payment', roleMiddleware(['admin', 'staff']), upload.single('payment_proof'), validate('verifyPayment'), verifyPayment);

module.exports = router;
