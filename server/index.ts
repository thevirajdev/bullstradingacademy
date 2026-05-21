import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import Razorpay from 'razorpay';
import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const prisma = new PrismaClient({
  errorFormat: 'minimal',
  datasources: {
    db: { url: process.env.DATABASE_URL }
  }
});
const PORT = process.env.PORT || 3000;

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-123';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_dummykey',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummysecret'
});

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'dummy@gmail.com',
    pass: process.env.SMTP_PASS || 'dummypass'
  }
});
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const authenticateAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = authHeader.split(' ')[1];
  try {
    jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

app.post('/api/auth/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Invalid password' });
  }
});

// Basic health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running!' });
});

app.get('/api/dashboard/stats', authenticateAdmin, async (req, res) => {
  try {
    const totalLeads = await prisma.lead.count();
    const todayLeads = await prisma.lead.count({
      where: {
        createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) }
      }
    });
    const activeStudents = await prisma.student.count();
    const upcomingClasses = await prisma.liveClass.count();
    
    // Revenue sum from Enrollments (assuming amount is stored or calculated, but we can do a sum of payments)
    // For now we count enrollments or mock revenue if not stored easily
    const enrollments = await prisma.enrollment.findMany({
      where: { status: 'Completed' }
    });
    
    // We can also get active forms
    const forms = await prisma.form.count();

    // Fetch recent activities
    const recentLeads = await prisma.lead.findMany({
      take: 2,
      orderBy: { createdAt: 'desc' }
    });
    const recentStudents = await prisma.student.findMany({
      take: 2,
      orderBy: { createdAt: 'desc' }
    });
    const recentClasses = await prisma.liveClass.findMany({
      take: 1,
      orderBy: { createdAt: 'desc' }
    });

    const recentActivities = [
      ...recentLeads.map(l => ({ id: `l-${l.id}`, type: "lead", message: `New lead: ${l.name}`, time: l.createdAt, iconType: 'UserPlus' })),
      ...recentStudents.map(s => ({ id: `s-${s.id}`, type: "student", message: `New student: ${s.name}`, time: s.createdAt, iconType: 'GraduationCap' })),
      ...recentClasses.map(c => ({ id: `c-${c.id}`, type: "class", message: `New class: ${c.title}`, time: c.createdAt, iconType: 'Calendar' }))
    ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 5);

    res.json({
      totalLeads,
      todayLeads,
      activeStudents,
      upcomingClasses,
      revenue: enrollments.length * 33333,
      formsCount: forms,
      recentActivities
    });
  } catch (error) {
    console.error("Stats Error:", error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Events API
app.get('/api/events', async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(events);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

app.get('/api/events/:id', async (req, res) => {
  try {
    const event = await prisma.event.findUnique({
      where: { id: req.params.id }
    });
    if (event) {
      res.json(event);
    } else {
      res.status(404).json({ error: 'Event not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

app.post('/api/events', authenticateAdmin, async (req, res) => {
  try {
    const { timeline, guidelines, support, organizedBy, seatsTotal, seatsBooked, ...rest } = req.body;
    const event = await prisma.event.create({
      data: {
        ...rest,
        seatsTotal: Number(seatsTotal),
        seatsBooked: Number(seatsBooked),
        timeline: JSON.stringify(timeline || []),
        guidelines: JSON.stringify(guidelines || []),
        support: JSON.stringify(support || {}),
        organizedBy: JSON.stringify(organizedBy || {})
      }
    });
    res.json(event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

app.put('/api/events/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { timeline, guidelines, support, organizedBy, seatsTotal, seatsBooked, createdAt, updatedAt, ...rest } = req.body;
    const event = await prisma.event.update({
      where: { id },
      data: {
        ...rest,
        seatsTotal: Number(seatsTotal),
        seatsBooked: Number(seatsBooked),
        timeline: JSON.stringify(timeline || []),
        guidelines: JSON.stringify(guidelines || []),
        support: JSON.stringify(support || {}),
        organizedBy: JSON.stringify(organizedBy || {})
      }
    });
    res.json(event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

app.delete('/api/events/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.event.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// Blogs API
app.get('/api/blogs', async (req, res) => {
  try {
    const blogs = await prisma.blogPost.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(blogs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch blogs' });
  }
});

app.get('/api/blogs/:id', async (req, res) => {
  try {
    const blog = await prisma.blogPost.findUnique({
      where: { id: req.params.id }
    });
    if (blog) {
      res.json(blog);
    } else {
      res.status(404).json({ error: 'Blog not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch blog' });
  }
});

app.post('/api/blogs', authenticateAdmin, async (req, res) => {
  try {
    const { views, likes, comments, image, ...rest } = req.body;
    const blog = await prisma.blogPost.create({
      data: {
        ...rest,
        views: Number(views) || 0,
        likes: Number(likes) || 0,
        comments: Number(comments) || 0,
        imageUrl: image || null
      }
    });
    res.json(blog);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create blog' });
  }
});

app.put('/api/blogs/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { views, likes, comments, createdAt, updatedAt, image, ...rest } = req.body;
    const blog = await prisma.blogPost.update({
      where: { id },
      data: {
        ...rest,
        views: Number(views),
        likes: Number(likes),
        comments: Number(comments),
        imageUrl: image || null
      }
    });
    res.json(blog);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update blog' });
  }
});

app.delete('/api/blogs/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.blogPost.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete blog' });
  }
});

// Settings API (Homepage content, etc)
app.get('/api/settings/:section', async (req, res) => {
  try {
    const { section } = req.params;
    const block = await prisma.contentBlock.findUnique({
      where: { section }
    });
    if (block) {
      try {
        res.json(JSON.parse(block.content));
      } catch (e) {
        console.error(`Invalid JSON in block ${section}:`, e);
        res.json({});
      }
    } else {
      res.status(404).json({ error: 'Not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

app.post('/api/settings/:section', authenticateAdmin, async (req, res) => {
  try {
    const { section } = req.params;
    const content = JSON.stringify(req.body);
    
    const block = await prisma.contentBlock.upsert({
      where: { section },
      update: { content, title: section },
      create: { section, title: section, content }
    });
    try {
      res.json(JSON.parse(block.content));
    } catch (e) {
      res.json(req.body);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

// Inquiries API
app.get('/api/inquiries', authenticateAdmin, async (req, res) => {
  try {
    const inquiries = await prisma.inquiry.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(inquiries);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch inquiries' });
  }
});

app.post('/api/inquiries', async (req, res) => {
  try {
    const inquiry = await prisma.inquiry.create({
      data: req.body
    });
    
    if (process.env.SMTP_USER) {
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: inquiry.email,
        subject: 'We Received Your Inquiry - Bulls Trading Academy',
        html: `
          <h1>Hi ${inquiry.name},</h1>
          <p>Thank you for reaching out to us. We have received your message regarding: <strong>${inquiry.subject}</strong>.</p>
          <p>Our team will get back to you as soon as possible.</p>
          <br/>
          <p>Thanks,<br/>Bulls Trading Academy Team</p>
        `
      }).catch(err => console.log('Email send error:', err));
    }

    res.json(inquiry);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create inquiry' });
  }
});

app.put('/api/inquiries/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { createdAt, updatedAt, ...rest } = req.body;
    const inquiry = await prisma.inquiry.update({
      where: { id },
      data: rest
    });
    res.json(inquiry);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update inquiry' });
  }
});

app.delete('/api/inquiries/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.inquiry.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete inquiry' });
  }
});

// --- CRM & LMS API ROUTES ---

// Leads API
app.get('/api/leads', authenticateAdmin, async (req, res) => {
  try {
    const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(leads);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});
app.post('/api/leads', authenticateAdmin, async (req, res) => {
  try {
    const lead = await prisma.lead.create({ data: req.body });
    res.json(lead);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

app.post('/api/leads/public', async (req, res) => {
  try {
    const lead = await prisma.lead.create({ data: req.body });
    
    // If it's an event registration, send pending email
    if (lead.source.startsWith('Event:') && process.env.SMTP_USER) {
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: lead.email,
        subject: 'Event Registration Pending - Bulls Trading Academy',
        html: `
          <h1>Hi ${lead.name},</h1>
          <p>Your registration for ${lead.source.replace('Event: ', '')} has been received.</p>
          <p>Your status is currently <strong>Pending Shortlisting</strong>.</p>
          <p>We will review your application and send you a payment link if you are shortlisted.</p>
          <br/>
          <p>Thanks,<br/>Bulls Trading Academy Team</p>
        `
      }).catch(err => console.log('Email send error:', err));
    }
    
    res.json(lead);
  } catch (error) { 
    console.error(error);
    res.status(500).json({ error: 'Failed' }); 
  }
});

app.put('/api/leads/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const lead = await prisma.lead.update({
      where: { id },
      data: req.body
    });

    if (status === 'Shortlisted' && lead.source.startsWith('Event:') && process.env.SMTP_USER) {
      const eventName = lead.source.replace('Event: ', '');
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: lead.email,
        subject: 'You are Shortlisted! Complete Your Event Registration',
        html: `
          <h1>Congratulations ${lead.name}!</h1>
          <p>You have been shortlisted for ${eventName}.</p>
          <p>Please click the link below to complete your payment and secure your seat.</p>
          <br/>
          <a href="http://localhost:5173/event-payment?leadId=${lead.id}&event=${encodeURIComponent(eventName)}" style="padding:10px 20px; background: #bf9c5c; color: #032110; text-decoration: none; border-radius: 5px;">Complete Payment</a>
          <br/><br/>
          <p>Thanks,<br/>Bulls Trading Academy Team</p>
        `
      }).catch(err => console.log('Email send error:', err));
    }

    res.json(lead);
  } catch (error) { 
    console.error(error);
    res.status(500).json({ error: 'Failed' }); 
  }
});
app.delete('/api/leads/:id', authenticateAdmin, async (req, res) => {
  try {
    await prisma.lead.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

// Forms API
app.get('/api/forms', authenticateAdmin, async (req, res) => {
  try {
    const forms = await prisma.form.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(forms);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});
app.post('/api/forms', authenticateAdmin, async (req, res) => {
  try {
    const form = await prisma.form.create({ data: req.body });
    res.json(form);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

// Batches API
app.get('/api/batches', authenticateAdmin, async (req, res) => {
  try {
    const batches = await prisma.batch.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(batches);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});
app.post('/api/batches', authenticateAdmin, async (req, res) => {
  try {
    const batch = await prisma.batch.create({ data: req.body });
    res.json(batch);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

// Live Classes API
app.get('/api/classes', authenticateAdmin, async (req, res) => {
  try {
    const classes = await prisma.liveClass.findMany({ include: { batch: true }, orderBy: { createdAt: 'desc' } });
    res.json(classes);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});
app.post('/api/classes', authenticateAdmin, async (req, res) => {
  try {
    const liveClass = await prisma.liveClass.create({ data: req.body });
    res.json(liveClass);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});
app.delete('/api/classes/:id', authenticateAdmin, async (req, res) => {
  try {
    await prisma.liveClass.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

// Payments API
app.get('/api/payments', authenticateAdmin, async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({ include: { student: true }, orderBy: { createdAt: 'desc' } });
    res.json(payments);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});
app.post('/api/payments', authenticateAdmin, async (req, res) => {
  try {
    const payment = await prisma.payment.create({ data: req.body });
    res.json(payment);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

// Students API
app.get('/api/students', authenticateAdmin, async (req, res) => {
  try {
    const students = await prisma.student.findMany({ include: { batch: true }, orderBy: { createdAt: 'desc' } });
    res.json(students);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});
app.post('/api/students', authenticateAdmin, async (req, res) => {
  try {
    const student = await prisma.student.create({ data: req.body });
    res.json(student);
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});
app.delete('/api/students/:id', authenticateAdmin, async (req, res) => {
  try {
    await prisma.student.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
});

// Settings API
app.get('/api/settings/:key', async (req, res) => {
  try {
    const setting = await prisma.setting.findUnique({
      where: { key: req.params.key }
    });
    if (setting) {
      res.json(JSON.parse(setting.value));
    } else {
      res.status(404).json({ error: 'Setting not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch setting' });
  }
});

app.post('/api/settings/:key', authenticateAdmin, async (req, res) => {
  try {
    const { key } = req.params;
    const value = JSON.stringify(req.body);
    const setting = await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value }
    });
    res.json(JSON.parse(setting.value));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update setting' });
  }
});
// --- ENROLLMENT & PAYMENT API ---

app.post('/api/enroll/check', async (req, res) => {
  try {
    const { phone } = req.body;
    const existing = await prisma.enrollment.findFirst({
      where: { phone, status: 'Completed' },
      orderBy: { createdAt: 'desc' }
    });
    if (existing) {
      return res.json({ active: true, data: existing });
    }
    return res.json({ active: false });
  } catch (error) {
    console.error('Check error:', error);
    res.status(500).json({ error: 'Failed to check enrollment' });
  }
});

app.post('/api/enroll/send-resources', async (req, res) => {
  try {
    const { enrollmentId } = req.body;
    const enrollment = await prisma.enrollment.findUnique({ where: { id: enrollmentId } });
    if (!enrollment) return res.status(404).json({ error: 'Not found' });
    
    if (process.env.SMTP_USER) {
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: enrollment.email,
        subject: 'Your Bulls Trading Academy Resources',
        html: `
          <h1>Welcome Back, ${enrollment.name}!</h1>
          <p>Here are your premium trading resources and community links.</p>
          <br/>
          <a href="https://discord.gg/example" style="padding:10px 20px; background: #032110; color: #bf9c5c; text-decoration: none; border-radius: 5px;">Join Premium Discord</a>
          <br/><br/>
          <a href="https://drive.google.com/example" style="padding:10px 20px; background: #bf9c5c; color: #032110; text-decoration: none; border-radius: 5px;">Access Course Material</a>
        `
      });
    } else {
      console.log('Skipping email send (SMTP_USER not configured)');
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Send resources error:', error);
    res.status(500).json({ error: 'Failed to send resources' });
  }
});

app.post('/api/enroll', async (req, res) => {
  try {
    const { name, email, phone, paymentType, amount } = req.body;
    
    // Create enrollment record
    const enrollment = await prisma.enrollment.create({
      data: {
        name,
        email,
        phone,
        paymentType,
        amount,
        status: 'Pending'
      }
    });

    if (process.env.SMTP_USER) {
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: enrollment.email,
        subject: 'Payment Pending - Bulls Trading Academy',
        html: `
          <h1>Hi ${enrollment.name},</h1>
          <p>Your enrollment for ₹${amount} is currently pending.</p>
          <p>Please scan the QR code on our website and send a screenshot of the successful payment to our WhatsApp number: <strong>+91-9999999999</strong>.</p>
          <p>Once verified, you will receive another email with access to all premium resources.</p>
          <br/>
          <p>Thanks,<br/>Bulls Trading Academy Team</p>
        `
      }).catch(err => console.log('Email send error:', err));
    }

    res.json({ 
      success: true, 
      enrollmentId: enrollment.id
    });
  } catch (error: any) {
    console.error('Enrollment error:', error);
    res.status(500).json({ error: 'Failed to initiate enrollment', details: error.message });
  }
});

// Admin list enrollments
app.get('/api/enroll', authenticateAdmin, async (req, res) => {
  try {
    const enrollments = await prisma.enrollment.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch enrollments' });
  }
});

// Admin verify enrollment
app.post('/api/enroll/:id/verify-admin', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const enrollment = await prisma.enrollment.update({
      where: { id },
      data: { status: 'Completed' }
    });

    if (process.env.SMTP_USER) {
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: enrollment.email,
        subject: 'Welcome to Bulls Trading Academy - Payment Verified!',
        html: `
          <h1>Payment Confirmed, ${enrollment.name}!</h1>
          <p>Your payment of ₹${enrollment.amount} has been verified successfully by our admin team.</p>
          <p>Here are your premium trading resources and community links.</p>
          <br/>
          <a href="https://discord.gg/example" style="padding:10px 20px; background: #032110; color: #bf9c5c; text-decoration: none; border-radius: 5px;">Join Premium Discord</a>
          <br/><br/>
          <a href="https://drive.google.com/example" style="padding:10px 20px; background: #bf9c5c; color: #032110; text-decoration: none; border-radius: 5px;">Access Course Material</a>
        `
      }).catch(err => console.log('Email send error:', err));
    }

    res.json({ success: true, enrollment });
  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({ error: 'Failed to verify enrollment' });
  }
});

app.post('/api/enroll/verify', async (req, res) => {
  try {
    const { enrollmentId, paymentId, signature, emailTemplate, emailSubject } = req.body;
    
    const enrollment = await prisma.enrollment.findUnique({ where: { id: enrollmentId } });
    if (!enrollment) throw new Error("Enrollment not found");

    if (signature && process.env.RAZORPAY_KEY_SECRET && enrollment.paymentId) {
      const crypto = require('crypto');
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(enrollment.paymentId + "|" + paymentId)
        .digest('hex');
      
      if (expectedSignature !== signature) {
        return res.status(400).json({ error: 'Invalid payment signature' });
      }
    }

    await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: { status: 'Completed', paymentId }
    });

    const updatedEnrollment = await prisma.enrollment.findUnique({ where: { id: enrollmentId } });

    // Send Welcome Email with Invoice
    if (enrollment) {
      if (process.env.SMTP_USER) {
        const mailOptions = {
          from: process.env.SMTP_USER,
          to: enrollment.email,
          subject: emailSubject || 'Welcome to Bulls Trading Academy!',
          html: `
            <h3>Hi ${enrollment.name},</h3>
            <p>Your payment of ₹${enrollment.amount} has been successfully verified.</p>
            <br/>
            ${emailTemplate || '<p>Welcome to our community. Here are your links to get started...</p>'}
            <br/>
            <p>Attached is your invoice.</p>
          `,
          // In real scenario, attach PDF invoice
          attachments: [
            // { filename: 'invoice.pdf', content: generatedPdfBuffer }
          ]
        };
        await transporter.sendMail(mailOptions);
      } else {
        console.log('Skipping welcome email (SMTP_USER not configured)');
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ error: 'Failed to verify payment' });
  }
});
// --- FORMS & RESPONSES ---

app.get('/api/forms', authenticateAdmin, async (req, res) => {
  try {
    const forms = await prisma.form.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(forms);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch forms' });
  }
});

app.get('/api/forms/public', async (req, res) => {
  try {
    const forms = await prisma.form.findMany({
      where: { active: true },
      select: { id: true, name: true }
    });
    res.json(forms);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch forms' });
  }
});

app.get('/api/forms/public/:id', async (req, res) => {
  try {
    const form = await prisma.form.findUnique({ where: { id: req.params.id } });
    if (!form || !form.active) return res.status(404).json({ error: 'Form not found' });
    
    await prisma.form.update({
      where: { id: form.id },
      data: { views: form.views + 1 }
    });
    
    res.json(form);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch form' });
  }
});

app.post('/api/forms', authenticateAdmin, async (req, res) => {
  try {
    const form = await prisma.form.create({ data: req.body });
    res.json(form);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create form' });
  }
});

app.put('/api/forms/:id', authenticateAdmin, async (req, res) => {
  try {
    const form = await prisma.form.update({
      where: { id: req.params.id },
      data: req.body
    });
    res.json(form);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update form' });
  }
});

app.delete('/api/forms/:id', authenticateAdmin, async (req, res) => {
  try {
    // Delete related responses first
    await prisma.formResponse.deleteMany({ where: { formId: req.params.id } });
    await prisma.form.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete form' });
  }
});

app.post('/api/forms/:id/submit', async (req, res) => {
  try {
    const { data } = req.body;
    const form = await prisma.form.findUnique({ where: { id: req.params.id } });
    if (!form) return res.status(404).json({ error: 'Form not found' });

    const response = await prisma.formResponse.create({
      data: {
        formId: form.id,
        data: JSON.stringify(data)
      }
    });

    const newSubmissions = form.submissions + 1;
    const newConversion = form.views > 0 ? (newSubmissions / form.views) * 100 : 0;

    await prisma.form.update({
      where: { id: form.id },
      data: { 
        submissions: newSubmissions,
        conversion: parseFloat(newConversion.toFixed(2))
      }
    });

    res.json({ success: true, response });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit form' });
  }
});

app.get('/api/forms/:id/responses', authenticateAdmin, async (req, res) => {
  try {
    const responses = await prisma.formResponse.findMany({
      where: { formId: req.params.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(responses);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch responses' });
  }
});

app.get('/api/knowledge', authenticateAdmin, async (req, res) => {
  try {
    const filePath = path.join(__dirname, 'knowledge.txt');
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      res.json({ content });
    } else {
      res.json({ content: '' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to read knowledge file' });
  }
});

app.put('/api/knowledge', authenticateAdmin, async (req, res) => {
  try {
    const filePath = path.join(__dirname, 'knowledge.txt');
    fs.writeFileSync(filePath, req.body.content || '', 'utf-8');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to write knowledge file' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
