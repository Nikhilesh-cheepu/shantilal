-- CreateTable
CREATE TABLE "AdsDaily" (
    "day" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "campaignName" TEXT NOT NULL,
    "impressions" INTEGER NOT NULL,
    "clicks" INTEGER NOT NULL,
    "costMicros" BIGINT NOT NULL,
    "conversions" DOUBLE PRECISION NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdsDaily_pkey" PRIMARY KEY ("day","campaignId")
);

-- CreateTable
CREATE TABLE "AdsConversionDaily" (
    "day" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "allConversions" DOUBLE PRECISION NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdsConversionDaily_pkey" PRIMARY KEY ("day","campaignId","action")
);

