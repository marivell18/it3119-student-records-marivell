# Student Records System

Author: Marivell
Class demonstration. Fictional records only.

## Features
- Operator sign-in
- Add, edit, delete student records
- Search by name or student number
- View courses and departments
- Count students by course
- Automatic update timestamps

## Technologies Used
VS Code, Node.js, HTML/CSS/JavaScript, Vite, Supabase, GitHub, Vercel

## Local Setup
1. Clone or download this repository
2. Run `npm install`
3. Copy `.env.example` to `.env.local`
4. Add your Supabase URL and public key
5. Run `npm run dev`

## Database Information
Three tables: department, courses, and students. Row Level Security (RLS) ensures only approved operators access records.

## Notes
- Uses fictional/sample data only
- Do not enter real personal information
- Keep `.env.local` private — never commit them to GitHub