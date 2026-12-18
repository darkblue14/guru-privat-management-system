ALTER TABLE "tutor_invite" ADD COLUMN "invite_code" VARCHAR(12);

CREATE UNIQUE INDEX "tutor_invite_invite_code_key" ON "tutor_invite"("invite_code");
