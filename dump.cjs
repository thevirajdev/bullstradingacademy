const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient();

async function dump() {
  console.log("Dumping SQLite database...");
  const data = {};
  
  data.Event = await prisma.event.findMany();
  data.BlogPost = await prisma.blogPost.findMany();
  data.Testimonial = await prisma.testimonial.findMany();
  data.ContentBlock = await prisma.contentBlock.findMany();
  data.Setting = await prisma.setting.findMany();
  data.Inquiry = await prisma.inquiry.findMany();
  data.Lead = await prisma.lead.findMany();
  data.Batch = await prisma.batch.findMany();
  data.Student = await prisma.student.findMany();
  data.LiveClass = await prisma.liveClass.findMany();
  data.Enrollment = await prisma.enrollment.findMany();
  data.Payment = await prisma.payment.findMany();
  data.Form = await prisma.form.findMany();
  data.FormResponse = await prisma.formResponse.findMany();

  fs.writeFileSync('db_dump.json', JSON.stringify(data, null, 2));
  console.log("Dump complete! Saved to db_dump.json");
}

dump().catch(console.error).finally(() => prisma.$disconnect());
