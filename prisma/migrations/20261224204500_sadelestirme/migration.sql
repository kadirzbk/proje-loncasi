-- AlterTable
ALTER TABLE "Guild" DROP COLUMN "hp",
DROP COLUMN "maxHp",
DROP COLUMN "mortar",
DROP COLUMN "wood";

-- AlterTable
ALTER TABLE "Membership" DROP COLUMN "rank";

-- AlterTable
ALTER TABLE "Quest" DROP COLUMN "description";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "bio";

-- DropEnum
DROP TYPE "Rank";

