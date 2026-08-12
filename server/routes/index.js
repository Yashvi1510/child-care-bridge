import authRoutes from './authRoutes.js';
import childRoutes from './childRoutes.js';
import productRoutes from './productRoutes.js';
import doctorRoutes from './doctorRoutes.js';
import therapistRoutes from './therapistRoutes.js';
import appointmentRoutes from './appointmentRoutes.js';
import aiRoutes from './aiRoutes.js';
import orderRoutes from './orderRoutes.js';
import communityRoutes from './communityRoutes.js';
import adminRoutes from './adminRoutes.js';

export default function registerRoutes(app) {
  app.use('/api/auth', authRoutes);
  app.use('/api/children', childRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/doctors', doctorRoutes);
  app.use('/api/therapists', therapistRoutes);
  app.use('/api/appointments', appointmentRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/community', communityRoutes);
  app.use('/api/admin', adminRoutes);
}
