import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";
import { slugify } from "../src/lib/slugify";

config({ path: ".env.local" });

const adapter = new PrismaPg({
  connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const CATEGORIES = [
  "Plumbing",
  "Electrical",
  "Masonry",
  "Carpentry",
  "AC & Refrigeration",
  "Landscaping",
  "Welding",
  "Cleaning",
] as const;

async function main(): Promise<void> {
  const adminPhoto = "https://images.unsplash.com/photo-1585240975858-7264fd020798?q=80&w=400&auto=format&fit=crop";
  const clientPhoto = "https://images.unsplash.com/photo-1651684215020-f7a5b6610f23?q=80&w=400&auto=format&fit=crop";

  const admin = await prisma.user.upsert({
    where: { email: "admin@ondemand.demo" },
    update: { photoUrl: adminPhoto },
    create: {
      email: "admin@ondemand.demo",
      name: "OnDemand Admin",
      isAdmin: true,
      isClient: false,
      parish: "KINGSTON",
      emailVerified: new Date(),
      photoUrl: adminPhoto,
    },
  });

  const client = await prisma.user.upsert({
    where: { email: "client@ondemand.demo" },
    update: { photoUrl: clientPhoto, referralCode: "ANDRECAM01" },
    create: {
      email: "client@ondemand.demo",
      name: "Andre Campbell",
      phone: "+1-876-555-0101",
      isClient: true,
      parish: "ST_ANDREW",
      emailVerified: new Date(),
      photoUrl: clientPhoto,
      referralCode: "ANDRECAM01",
    },
  });

  // Referred by Andre — demonstrates the referral stats on /client/rewards.
  const referredFriend = await prisma.user.upsert({
    where: { email: "friend@ondemand.demo" },
    update: { referralCode: "KIMFACEY1" },
    create: {
      email: "friend@ondemand.demo",
      name: "Kimberly Facey",
      phone: "+1-876-555-0199",
      isClient: true,
      parish: "KINGSTON",
      emailVerified: new Date(),
      referralCode: "KIMFACEY1",
    },
  });

  const categoryByName = new Map<string, string>();
  for (const name of CATEGORIES) {
    const category = await prisma.serviceCategory.upsert({
      where: { name },
      update: {},
      create: { name, slug: slugify(name), createdById: admin.id },
    });
    categoryByName.set(name, category.id);
  }

  const providerSeeds = [
    {
      email: "marcia.plumbing@ondemand.demo",
      name: "Marcia Reid",
      parish: "KINGSTON" as const,
      category: "Plumbing",
      price: 4500,
      bio: "15 years fixing leaks, installs, and drainage across Kingston. HEART certified.",
      rating: 4.8,
      reviews: 21,
      status: "APPROVED" as const,
      photo: "https://images.unsplash.com/photo-1618298363483-e31a31f1a1e2?q=80&w=400&auto=format&fit=crop",
    },
    {
      email: "kevin.electrical@ondemand.demo",
      name: "Kevin Brown",
      parish: "ST_ANDREW" as const,
      category: "Electrical",
      price: 5000,
      bio: "Licensed electrician — rewiring, panel upgrades, and troubleshooting.",
      rating: 4.9,
      reviews: 34,
      status: "APPROVED" as const,
      photo: "https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?q=80&w=400&auto=format&fit=crop",
    },
    {
      email: "paul.masonry@ondemand.demo",
      name: "Paul Anderson",
      parish: "KINGSTON" as const,
      category: "Masonry",
      price: 6000,
      bio: "Block work, tiling, and finishing. Portfolio of 40+ completed jobs.",
      rating: 4.6,
      reviews: 12,
      status: "APPROVED" as const,
      photo: "https://images.unsplash.com/photo-1614023342667-6f060e9d1e04?q=80&w=400&auto=format&fit=crop",
    },
    {
      email: "shauna.carpentry@ondemand.demo",
      name: "Shauna Grant",
      parish: "ST_ANDREW" as const,
      category: "Carpentry",
      price: 5500,
      bio: "Custom furniture, cabinetry, and repairs.",
      rating: 4.7,
      reviews: 18,
      status: "APPROVED" as const,
      photo: "https://images.unsplash.com/photo-1507152832244-10d45c7eda57?q=80&w=400&auto=format&fit=crop",
    },
    {
      email: "orville.ac@ondemand.demo",
      name: "Orville Thompson",
      parish: "KINGSTON" as const,
      category: "AC & Refrigeration",
      price: 5200,
      bio: "AC installation, servicing, and refrigeration repair. NSTA certified.",
      rating: 4.9,
      reviews: 27,
      status: "APPROVED" as const,
      photo: "https://images.unsplash.com/photo-1596529257881-85dfcdc8f880?q=80&w=400&auto=format&fit=crop",
    },
    {
      email: "tanya.landscaping@ondemand.demo",
      name: "Tanya Morris",
      parish: "ST_ANDREW" as const,
      category: "Landscaping",
      price: 3800,
      bio: "Lawn care, garden design, and yard cleanups.",
      rating: 4.5,
      reviews: 9,
      status: "APPROVED" as const,
      photo: "https://images.unsplash.com/photo-1614174756993-80e8a9ca854b?q=80&w=400&auto=format&fit=crop",
    },
    {
      email: "delroy.welding@ondemand.demo",
      name: "Delroy Clarke",
      parish: "KINGSTON" as const,
      category: "Welding",
      price: 4800,
      bio: "Gates, grilles, and structural welding.",
      rating: 4.4,
      reviews: 7,
      status: "APPROVED" as const,
      photo: "https://images.unsplash.com/photo-1769636929231-3cd7f853d038?q=80&w=400&auto=format&fit=crop",
    },
    {
      email: "nadine.cleaning@ondemand.demo",
      name: "Nadine Williams",
      parish: "ST_ANDREW" as const,
      category: "Cleaning",
      price: 3500,
      bio: "Residential and post-construction deep cleaning.",
      rating: 4.8,
      reviews: 15,
      status: "APPROVED" as const,
      photo: "https://images.unsplash.com/photo-1507152927179-bc4ebfef7103?q=80&w=400&auto=format&fit=crop",
    },
    {
      email: "richard.plumbing@ondemand.demo",
      name: "Richard Dixon",
      parish: "ST_ANDREW" as const,
      category: "Plumbing",
      price: 4200,
      bio: "New to OnDemand — awaiting document review.",
      rating: 0,
      reviews: 0,
      status: "PENDING" as const,
      photo: "https://images.unsplash.com/photo-1783899557548-72f4f8476a2f?q=80&w=400&auto=format&fit=crop",
    },
  ];

  const providerIdByEmail = new Map<string, string>();
  const providerUserIdByEmail = new Map<string, string>();

  for (const seed of providerSeeds) {
    const user = await prisma.user.upsert({
      where: { email: seed.email },
      update: { photoUrl: seed.photo },
      create: {
        email: seed.email,
        name: seed.name,
        phone: "+1-876-555-0" + Math.floor(100 + Math.random() * 900),
        isClient: false,
        isProvider: true,
        parish: seed.parish,
        emailVerified: new Date(),
        photoUrl: seed.photo,
      },
    });

    const profile = await prisma.providerProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        bio: seed.bio,
        verificationStatus: seed.status,
        averageRating: seed.rating,
        reviewCount: seed.reviews,
        idDocumentUrl: seed.status === "APPROVED" ? "seed-placeholder://id-document" : null,
        certificationUrl: seed.status === "APPROVED" ? "seed-placeholder://certification" : null,
      },
    });

    providerIdByEmail.set(seed.email, profile.id);
    providerUserIdByEmail.set(seed.email, user.id);

    const categoryId = categoryByName.get(seed.category);
    if (categoryId) {
      await prisma.providerService.upsert({
        where: { providerId_categoryId: { providerId: profile.id, categoryId } },
        update: {},
        create: {
          providerId: profile.id,
          categoryId,
          price: seed.price,
          description: `${seed.category} services in ${seed.parish.replace("_", " ")}`,
        },
      });
    }
  }

  const marciaId = providerIdByEmail.get("marcia.plumbing@ondemand.demo")!;
  const kevinId = providerIdByEmail.get("kevin.electrical@ondemand.demo")!;
  const orvilleId = providerIdByEmail.get("orville.ac@ondemand.demo")!;
  const paulId = providerIdByEmail.get("paul.masonry@ondemand.demo")!;
  const nadineId = providerIdByEmail.get("nadine.cleaning@ondemand.demo")!;
  const plumbingId = categoryByName.get("Plumbing")!;
  const electricalId = categoryByName.get("Electrical")!;
  const acId = categoryByName.get("AC & Refrigeration")!;
  const masonryId = categoryByName.get("Masonry")!;
  const cleaningId = categoryByName.get("Cleaning")!;

  const existingBookings = await prisma.booking.count({ where: { clientId: client.id } });
  if (existingBookings === 0) {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    // 1. Freshly requested, awaiting provider response.
    await prisma.booking.create({
      data: {
        clientId: client.id,
        providerId: marciaId,
        categoryId: plumbingId,
        status: "REQUESTED",
        scheduledDate: new Date(now + 2 * day),
        description: "Kitchen sink is leaking under the cabinet, needs inspection and repair.",
        addressLine: "12 Hope Road, Kingston 6",
        parish: "ST_ANDREW",
        depositAmount: 900,
        finalAmount: 4500,
        expiresAt: new Date(now + 2 * day),
      },
    });

    // 2. Accepted, deposit paid, confirmed, on the way — mid-flow.
    const activeBooking = await prisma.booking.create({
      data: {
        clientId: client.id,
        providerId: kevinId,
        categoryId: electricalId,
        status: "ON_THE_WAY",
        scheduledDate: new Date(now + day),
        description: "Breaker panel keeps tripping when the AC and stove run together.",
        addressLine: "8 Trafalgar Road, Kingston 5",
        parish: "ST_ANDREW",
        depositAmount: 1000,
        finalAmount: 5000,
        depositPaid: true,
        acceptedAt: new Date(now - 3 * 60 * 60 * 1000),
      },
    });
    await prisma.payment.create({
      data: {
        bookingId: activeBooking.id,
        amount: 1000,
        type: "DEPOSIT",
        status: "SUCCEEDED",
        transactionRef: "seed_pi_deposit_kevin",
      },
    });
    await prisma.message.createMany({
      data: [
        { bookingId: activeBooking.id, senderId: client.id, content: "Hi Kevin, just confirming you're still good for today?" },
        { bookingId: activeBooking.id, senderId: providerUserIdByEmail.get("kevin.electrical@ondemand.demo")!, content: "Yes! On the way now, should be there in 20 minutes." },
      ],
    });

    // 3. Completed, final paid, closed, reviewed.
    const closedBooking = await prisma.booking.create({
      data: {
        clientId: client.id,
        providerId: orvilleId,
        categoryId: acId,
        status: "CLOSED",
        scheduledDate: new Date(now - 5 * day),
        description: "Annual AC service for two split units.",
        addressLine: "3 Waterloo Road, Kingston 10",
        parish: "ST_ANDREW",
        depositAmount: 1040,
        finalAmount: 5200,
        depositPaid: true,
        finalPaid: true,
        acceptedAt: new Date(now - 6 * day),
        completedAt: new Date(now - 5 * day),
        closedAt: new Date(now - 5 * day + 60 * 60 * 1000),
      },
    });
    await prisma.payment.createMany({
      data: [
        { bookingId: closedBooking.id, amount: 1040, type: "DEPOSIT", status: "SUCCEEDED", transactionRef: "seed_pi_deposit_orville" },
        { bookingId: closedBooking.id, amount: 4160, type: "FINAL", status: "SUCCEEDED", transactionRef: "seed_pi_final_orville" },
      ],
    });
    await prisma.review.create({
      data: {
        bookingId: closedBooking.id,
        reviewerId: client.id,
        revieweeId: providerUserIdByEmail.get("orville.ac@ondemand.demo")!,
        rating: 5,
        comment: "Quick, professional, and explained everything. Highly recommend!",
      },
    });

    // 4. Disputed booking for the admin dispute-resolution demo.
    const disputedBooking = await prisma.booking.create({
      data: {
        clientId: client.id,
        providerId: paulId,
        categoryId: masonryId,
        status: "DISPUTED",
        scheduledDate: new Date(now - 2 * day),
        description: "Patio tiling job — client says finish quality does not match the quote.",
        addressLine: "21 Old Hope Road, Kingston 6",
        parish: "ST_ANDREW",
        depositAmount: 1200,
        finalAmount: 6000,
        depositPaid: true,
        acceptedAt: new Date(now - 3 * day),
        completedAt: new Date(now - 2 * day),
      },
    });
    await prisma.payment.create({
      data: { bookingId: disputedBooking.id, amount: 1200, type: "DEPOSIT", status: "SUCCEEDED", transactionRef: "seed_pi_deposit_paul" },
    });
    await prisma.dispute.create({
      data: {
        bookingId: disputedBooking.id,
        raisedById: client.id,
        reason: "JOB_NOT_COMPLETED",
        description: "Tile edges are uneven and grout lines are inconsistent throughout the patio.",
        status: "OPEN",
      },
    });
  }

  // Referral + XP demo data — kept independent of the existingBookings guard above
  // so it still backfills correctly on a database that already had the original
  // 4 demo bookings seeded before this feature existed.
  const existingReferral = await prisma.referral.findUnique({ where: { referredUserId: referredFriend.id } });
  if (!existingReferral) {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    const closedBooking = await prisma.booking.findFirstOrThrow({
      where: { clientId: client.id, providerId: orvilleId, status: "CLOSED" },
    });

    // Referred friend's own completed booking — qualifies the referral below.
    const friendBooking = await prisma.booking.create({
      data: {
        clientId: referredFriend.id,
        providerId: nadineId,
        categoryId: cleaningId,
        status: "CLOSED",
        scheduledDate: new Date(now - 3 * day),
        description: "Post-move deep clean for a two-bedroom apartment.",
        addressLine: "45 Dunrobin Avenue, Kingston 8",
        parish: "KINGSTON",
        depositAmount: 700,
        finalAmount: 3500,
        depositPaid: true,
        finalPaid: true,
        acceptedAt: new Date(now - 4 * day),
        completedAt: new Date(now - 3 * day),
        closedAt: new Date(now - 3 * day + 60 * 60 * 1000),
      },
    });
    await prisma.payment.createMany({
      data: [
        { bookingId: friendBooking.id, amount: 700, type: "DEPOSIT", status: "SUCCEEDED", transactionRef: "seed_pi_deposit_friend" },
        { bookingId: friendBooking.id, amount: 2800, type: "FINAL", status: "SUCCEEDED", transactionRef: "seed_pi_final_friend" },
      ],
    });

    const referral = await prisma.referral.upsert({
      where: { referredUserId: referredFriend.id },
      update: {},
      create: {
        referrerId: client.id,
        referredUserId: referredFriend.id,
        status: "QUALIFIED",
        qualifiedAt: new Date(now - 3 * day + 60 * 60 * 1000),
      },
    });

    // XP history matching the events the seeded bookings/review represent — real
    // dedupeKeys so this stays consistent with what the live grantXp() flow would
    // have produced, and running the seed again is a safe no-op (unique constraint).
    const xpGrants = [
      { userId: client.id, amount: 50, reason: "ACCOUNT_CREATED", dedupeKey: `account-created:${client.id}` },
      { userId: client.id, amount: 100, reason: "FIRST_BOOKING_COMPLETED", dedupeKey: `booking-completed:${closedBooking.id}` },
      { userId: client.id, amount: 25, reason: "REVIEW_SUBMITTED", dedupeKey: `review:${closedBooking.id}:${client.id}` },
      { userId: client.id, amount: 150, reason: "REFERRAL_QUALIFIED", dedupeKey: `referral-qualified:${referral.id}` },
      { userId: client.id, amount: 100, reason: "REFERRAL_BOOKING_COMPLETED", dedupeKey: `referral-first-booking:${referral.id}` },
      { userId: referredFriend.id, amount: 50, reason: "ACCOUNT_CREATED", dedupeKey: `account-created:${referredFriend.id}` },
      { userId: referredFriend.id, amount: 100, reason: "FIRST_BOOKING_COMPLETED", dedupeKey: `booking-completed:${friendBooking.id}` },
    ];
    for (const grant of xpGrants) {
      await prisma.xpTransaction.upsert({
        where: { dedupeKey: grant.dedupeKey },
        update: {},
        create: grant,
      });
    }
    await prisma.user.update({
      where: { id: client.id },
      data: { xp: xpGrants.filter((g) => g.userId === client.id).reduce((sum, g) => sum + g.amount, 0) },
    });
    await prisma.user.update({
      where: { id: referredFriend.id },
      data: { xp: xpGrants.filter((g) => g.userId === referredFriend.id).reduce((sum, g) => sum + g.amount, 0) },
    });
  }

  console.log("Seed complete:", {
    admin: admin.email,
    client: client.email,
    categories: CATEGORIES.length,
    providers: providerSeeds.length,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
