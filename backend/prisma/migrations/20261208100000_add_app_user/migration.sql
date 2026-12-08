CREATE TABLE "app_user" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "role" VARCHAR(20) NOT NULL DEFAULT 'ADMIN',
    "tutor_id" VARCHAR(20),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "app_user_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "app_user_email_key" ON "app_user"("email");
CREATE UNIQUE INDEX "app_user_tutor_id_key" ON "app_user"("tutor_id");

ALTER TABLE "app_user"
ADD CONSTRAINT "app_user_tutor_id_fkey"
FOREIGN KEY ("tutor_id") REFERENCES "tutor"("tutor_id")
ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "tutor_invite" (
    "tutor_id" VARCHAR(20) NOT NULL,
    "token_hash" VARCHAR(64) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "used_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tutor_invite_pkey" PRIMARY KEY ("tutor_id"),
    CONSTRAINT "tutor_invite_tutor_id_fkey" FOREIGN KEY ("tutor_id")
        REFERENCES "tutor"("tutor_id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "tutor_invite_token_hash_key" ON "tutor_invite"("token_hash");
