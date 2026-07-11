-- CreateTable
CREATE TABLE "university_testimonials" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "university_testimonials_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "university_testimonials_user_id_key" ON "university_testimonials"("user_id");

-- CreateIndex
CREATE INDEX "university_testimonials_created_at_idx" ON "university_testimonials"("created_at" DESC);

-- AddForeignKey
ALTER TABLE "university_testimonials" ADD CONSTRAINT "university_testimonials_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
