import { Router, Response } from 'express';
import fs from 'fs';
import { authenticate, AuthRequest } from '../middleware/auth';
import { uploadMiddleware } from '../config/upload';
import { getSupabaseAdmin } from '../config/supabase';
import { env } from '../config/env';

const router = Router();

router.post(
  '/',
  authenticate,
  uploadMiddleware.array('files', 5),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const files = req.files as Express.Multer.File[] | undefined;
    if (!files || files.length === 0) {
      res.status(400).json({ error: 'No files uploaded.' });
      return;
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      // Local fallback when SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set
      const urls = files.map((f) => `/uploads/${f.filename}`);
      res.status(201).json({ urls, storage: 'local' });
      return;
    }

    try {
      const bucket = env.supabase.storageBucket;
      const urls: string[] = [];

      for (const file of files) {
        const buffer = fs.readFileSync(file.path);
        const objectPath = `${req.user!.id}/${file.filename}`;

        const { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(objectPath, buffer, {
            contentType: file.mimetype,
            upsert: false,
          });

        // Clean up temporary local file after uploading to Supabase
        fs.unlink(file.path, () => {});

        if (uploadError) {
          throw new Error(`Supabase upload failed: ${uploadError.message}`);
        }

        const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(objectPath);
        urls.push(publicData.publicUrl);
      }

      res.status(201).json({ urls, storage: 'supabase' });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  }
);

export default router;
