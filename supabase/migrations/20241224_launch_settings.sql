-- Launch settings table
CREATE TABLE IF NOT EXISTS launch_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  launch_date TIMESTAMP WITH TIME ZONE,
  broadcast_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

-- Broadcast history table
CREATE TABLE IF NOT EXISTS broadcast_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  message TEXT NOT NULL,
  sent_by UUID REFERENCES admins(id) ON DELETE SET NULL,
  recipient_count INTEGER DEFAULT 0,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE launch_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE broadcast_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for launch_settings
-- Allow public read of launch settings (needed for public countdown)
CREATE POLICY "Allow public read of launch settings"
  ON launch_settings
  FOR SELECT
  TO public
  USING (true);

-- Allow admins to update launch settings
CREATE POLICY "Allow admins to update launch settings"
  ON launch_settings
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admins
      WHERE admins.user_id = auth.uid()
    )
  );

-- Allow admins to insert launch settings
CREATE POLICY "Allow admins to insert launch settings"
  ON launch_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admins
      WHERE admins.user_id = auth.uid()
    )
  );

-- RLS Policies for broadcast_history
-- Allow admins to insert broadcast history
CREATE POLICY "Allow admins to insert broadcast history"
  ON broadcast_history
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admins
      WHERE admins.user_id = auth.uid()
    )
  );

-- Allow admins to read broadcast history
CREATE POLICY "Allow admins to read broadcast history"
  ON broadcast_history
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admins
      WHERE admins.user_id = auth.uid()
    )
  );

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_broadcast_history_sent_at ON broadcast_history(sent_at DESC);

-- Insert default launch settings if table is empty
INSERT INTO launch_settings (id, launch_date, broadcast_message)
SELECT 1, NULL, NULL
WHERE NOT EXISTS (SELECT 1 FROM launch_settings WHERE id = 1);
