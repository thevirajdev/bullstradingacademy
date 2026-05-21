import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding data...');

  const events = [
    {
      title: "Sitamarhi Offline Trading Workshop",
      date: "June 15, 2024",
      time: "10:00 AM - 4:00 PM",
      location: "Academy Headquarters, Sitamarhi",
      type: "Offline",
      status: "Open"
    },
    {
      title: "Mastering Institutional Order Flow",
      date: "June 22, 2024",
      time: "8:00 PM - 10:00 PM",
      location: "Zoom Live Stream",
      type: "Online Webinar",
      status: "Limited Seats"
    },
    {
      title: "Elite Community Meetup & Networking",
      date: "July 05, 2024",
      time: "6:00 PM onwards",
      location: "Patna Business Hub",
      type: "Meetup",
      status: "Registering"
    }
  ];

  // Seed events
  for (const ev of events) {
    const existing = await prisma.event.findFirst({
      where: { title: ev.title }
    });
    if (!existing) {
      await prisma.event.create({
        data: ev
      });
      console.log(`Created event: ${ev.title}`);
    }
  }

  console.log('Seeding CRM data...');

  const leads = [
    { name: "Rahul Sharma", email: "rahul@example.com", phone: "+91 9876543210", score: 85, status: "Hot Lead", source: "Instagram Ads", tags: JSON.stringify(["Beginner", "Serious"]) },
    { name: "Amit Kumar", email: "amit@example.com", phone: "+91 9123456789", score: 62, status: "Follow Up", source: "Organic Search", tags: JSON.stringify(["Intermediate", "EMI Interested"]) },
    { name: "Priya Singh", email: "priya@example.com", phone: "+91 9988776655", score: 95, status: "Ready to Buy", source: "Referral", tags: JSON.stringify(["Crypto", "High Budget"]) }
  ];
  for (const lead of leads) {
    await prisma.lead.create({ data: lead });
  }

  const forms = [
    { name: "Masterclass Registration", active: true, fields: JSON.stringify([]), views: 1240, submissions: 450, conversion: 36.2 },
    { name: "Consultation Request", active: true, fields: JSON.stringify([]), views: 320, submissions: 45, conversion: 14.0 }
  ];
  for (const form of forms) {
    await prisma.form.create({ data: form });
  }

  const batches = [
    { name: "Alpha Trading Q3", program: "Masterclass Pro", mentor: "Rahul S.", startDate: "2026-06-01", endDate: "2026-09-01", maxCapacity: 50, status: "Upcoming", days: "Mon, Wed, Fri" },
    { name: "Crypto Mastery May", program: "Crypto Advanced", mentor: "Amit K.", startDate: "2026-05-10", endDate: "2026-07-10", maxCapacity: 30, status: "Active", days: "Sat, Sun" }
  ];
  let createdBatches: any[] = [];
  for (const batch of batches) {
    createdBatches.push(await prisma.batch.create({ data: batch }));
  }

  const students = [
    { name: "Vikash Singh", email: "vikash@test.com", phone: "987654321", program: "Masterclass Pro", batchId: createdBatches[0].id },
    { name: "Aditi Rao", email: "aditi@test.com", phone: "987654322", program: "Crypto Advanced", batchId: createdBatches[1].id }
  ];
  let createdStudents: any[] = [];
  for (const stu of students) {
    createdStudents.push(await prisma.student.create({ data: stu }));
  }

  const payments = [
    { amount: "₹15,000", method: "Razorpay", status: "Paid", studentId: createdStudents[0].id },
    { amount: "₹5,000", method: "EMI", status: "Partial", studentId: createdStudents[1].id, isEmi: true, emiNextDue: "2026-06-20", emiPaid: 1, emiTotal: 3 }
  ];
  for (const pay of payments) {
    await prisma.payment.create({ data: pay });
  }

  const classes = [
    { title: "Market Structure & Liquidity", date: "2026-05-25", time: "19:00", duration: "2 Hours", platform: "Google Meet", link: "meet.google.com/abc-xyz", batchId: createdBatches[0].id },
    { title: "Advanced Price Action", date: "2026-05-26", time: "18:00", duration: "1.5 Hours", platform: "Google Meet", link: "meet.google.com/def-uvw", batchId: createdBatches[1].id }
  ];
  for (const cls of classes) {
    await prisma.liveClass.create({ data: cls });
  }

  console.log('Seeding finished.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
