ALTER TABLE "university_financial_settings"
ADD COLUMN "tuition_semester1_payment_open" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "tuition_semester2_payment_open" BOOLEAN NOT NULL DEFAULT false;
