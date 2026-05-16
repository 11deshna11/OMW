import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://stmymynbfkshysyxodgl.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN0bXlteW5iZmtzaHlzeXhvZGdsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3NDQ5NTYsImV4cCI6MjA5NDMyMDk1Nn0.wy6vRZHftCcyds4q85aOPTwh5f8EA5hlPdA8wsd3q1o';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);