-- 1. Create the Users profile table bridging auth.users
CREATE TABLE IF NOT EXISTS public.users (
  id uuid references auth.users(id) on delete cascade not null primary key,
  email text not null,
  name text,
  role text check (role in ('student', 'teacher')) not null
);

-- Turn on Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to prevent conflicts if re-running
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Teachers can view all users" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;

-- Allow users to read their own profile
CREATE POLICY "Users can view own profile" 
ON public.users FOR SELECT 
USING ( auth.uid() = id );

-- Fix: Use auth.jwt() to prevent infinite recursion when querying the users table
CREATE POLICY "Teachers can view all users" 
ON public.users FOR SELECT 
USING ( (auth.jwt() -> 'user_metadata' ->> 'role') = 'teacher' );

-- Allow users to update their own profile (e.g., updating their name)
CREATE POLICY "Users can update own profile" 
ON public.users FOR UPDATE 
USING ( auth.uid() = id );


-- 2. Create the students_data table
CREATE TABLE IF NOT EXISTS public.students_data (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  attendance float default 0,
  grade text,
  status text default 'Enrolled'
);

-- Turn on RLS for students_data
ALTER TABLE public.students_data ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to prevent conflicts
DROP POLICY IF EXISTS "Students can view own data" ON public.students_data;
DROP POLICY IF EXISTS "Teachers can read all student data" ON public.students_data;
DROP POLICY IF EXISTS "Teachers can update all student data" ON public.students_data;

-- Students can read their own academic data
CREATE POLICY "Students can view own data" 
ON public.students_data FOR SELECT 
USING ( user_id = auth.uid() AND (auth.jwt() -> 'user_metadata' ->> 'role') = 'student' );

-- Teachers can view all student data
CREATE POLICY "Teachers can read all student data" 
ON public.students_data FOR SELECT 
USING ( (auth.jwt() -> 'user_metadata' ->> 'role') = 'teacher' );

-- Teachers can update any student data
CREATE POLICY "Teachers can update all student data" 
ON public.students_data FOR UPDATE
USING ( (auth.jwt() -> 'user_metadata' ->> 'role') = 'teacher' );


-- 3. Automatic Profile Creation Trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role)
  VALUES (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'name', 
    COALESCE(new.raw_user_meta_data->>'role', 'student')
  );
  
  IF COALESCE(new.raw_user_meta_data->>'role', 'student') = 'student' THEN
    INSERT INTO public.students_data (user_id) VALUES (new.id);
  END IF;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
