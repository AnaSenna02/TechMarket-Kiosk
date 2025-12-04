import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://atptwkqfdmpnlisfpsaz.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0cHR3a3FmZG1wbmxpc2Zwc2F6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4MjM2NDcsImV4cCI6MjA4MDM5OTY0N30.e9BsdY_f6YaIulD30yDnJ4ACktNorF4BWhcIBh7KxVc';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);