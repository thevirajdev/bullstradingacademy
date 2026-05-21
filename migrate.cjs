const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient();

async function migrate() {
  console.log("Reading from db_dump.json...");
  const data = JSON.parse(fs.readFileSync('db_dump.json', 'utf8'));
  
  console.log("Migrating data to MySQL...");

  // We need to disable foreign key checks or just insert in order if there are no relations that block
  // Luckily Prisma handles inserts straightforwardly if relations are optional or we insert them right.
  // We'll just create each table

  for (const event of data.Event) await prisma.event.create({ data: event });
  console.log("Migrated Event:", data.Event.length);

  for (const blog of data.BlogPost) await prisma.blogPost.create({ data: blog });
  console.log("Migrated BlogPost:", data.BlogPost.length);

  for (const testimonial of data.Testimonial) await prisma.testimonial.create({ data: testimonial });
  console.log("Migrated Testimonial:", data.Testimonial.length);

  for (const block of data.ContentBlock) await prisma.contentBlock.create({ data: block });
  console.log("Migrated ContentBlock:", data.ContentBlock.length);

  for (const setting of data.Setting) await prisma.setting.create({ data: setting });
  console.log("Migrated Setting:", data.Setting.length);

  for (const inquiry of data.Inquiry) await prisma.inquiry.create({ data: inquiry });
  console.log("Migrated Inquiry:", data.Inquiry.length);

  for (const lead of data.Lead) await prisma.lead.create({ data: lead });
  console.log("Migrated Lead:", data.Lead.length);

  for (const batch of data.Batch) await prisma.batch.create({ data: batch });
  console.log("Migrated Batch:", data.Batch.length);

  for (const student of data.Student) await prisma.student.create({ data: student });
  console.log("Migrated Student:", data.Student.length);

  for (const liveClass of data.LiveClass) await prisma.liveClass.create({ data: liveClass });
  console.log("Migrated LiveClass:", data.LiveClass.length);

  for (const enrollment of data.Enrollment) await prisma.enrollment.create({ data: enrollment });
  console.log("Migrated Enrollment:", data.Enrollment.length);

  for (const payment of data.Payment) await prisma.payment.create({ data: payment });
  console.log("Migrated Payment:", data.Payment.length);

  for (const form of data.Form) await prisma.form.create({ data: form });
  console.log("Migrated Form:", data.Form.length);

  for (const formRes of data.FormResponse) await prisma.formResponse.create({ data: formRes });
  console.log("Migrated FormResponse:", data.FormResponse.length);

  console.log("Migration complete!");
}

migrate().catch(console.error).finally(() => prisma.$disconnect());
