-- AlterEnum
ALTER TYPE "ProviderDocumentType" ADD VALUE 'POLICE_RECORD';

-- AlterTable
ALTER TABLE "ProviderProfile" ADD COLUMN     "bankAccountHolderName" TEXT,
ADD COLUMN     "bankAccountNumber" TEXT,
ADD COLUMN     "bankName" TEXT,
ADD COLUMN     "dateOfBirth" TIMESTAMP(3),
ADD COLUMN     "trn" TEXT;
