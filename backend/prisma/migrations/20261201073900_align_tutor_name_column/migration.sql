DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'tutor'
          AND column_name = 'nama_tutor'
    ) AND NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'tutor'
          AND column_name = 'nama'
    ) THEN
        ALTER TABLE "tutor" RENAME COLUMN "nama_tutor" TO "nama";
    END IF;
END $$;
