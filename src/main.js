import { supabase } from './supabaseClient.js';
import './style.css';

let courses = [];
let students = [];
let editingId = null;
const $ = (id) => document.getElementById(id);

async function loadCourses() {
  const { data, error } = await supabase.from('courses').select('*').order('course_name');
  if (error) return $('message').textContent = error.message;
  courses = data;
  $('course').innerHTML = '<option value="">Choose a course</option>' + courses.map(c =>
    `<option value="${c.course_id}">${c.course_code} - ${c.course_name}</option>`).join('');
}

async function loadStudents() {
  const { data, error } = await supabase.from('students').select('*, courses(course_name, course_code)').order('last_name');
  if (error) return $('message').textContent = error.message;
  students = data;
  render();
}

function render() {
  const term = $('search').value.trim().toLowerCase();
  const filtered = students.filter(s =>
    s.first_name.toLowerCase().includes(term) ||
    s.last_name.toLowerCase().includes(term) ||
    s.student_no.toLowerCase().includes(term)
  );
  $('message').textContent = `${filtered.length} student(s) loaded.`;
  $('student-list').innerHTML = filtered.map(s => `
    <li>
      ${s.student_no} | ${s.first_name} ${s.last_name} | Year ${s.year_level} | ${s.email} | ${s.course} | ${s.courses?.course_name || ''} | Updated: ${s.updated_at}
      <button data-edit="${s.student_id}">Edit</button>
      <button data-del="${s.student_id}">Delete</button>
    </li>`).join('');
  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => editStudent(b.dataset.edit));
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => deleteStudent(b.dataset.del));
}

function editStudent(id) {
  const s = students.find(x => String(x.student_id) === String(id));
  editingId = s.student_id;
  $('student-no').value = s.student_no;
  $('first-name').value = s.first_name;
  $('last-name').value = s.last_name;
  $('year-level').value = s.year_level;
  $('student-email').value = s.email;
  $('course').value = s.course_id;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function deleteStudent(id) {
  if (!confirm('Delete this student?')) return;
  const { error } = await supabase.from('students').delete().eq('student_id', id);
  if (error) return $('message').textContent = error.message;
  await loadStudents();
}

async function syncSession() {
  const { data } = await supabase.auth.getSession();
  const loggedIn = !!data.session;
  $('app-section').hidden = !loggedIn;
  $('sign-out').hidden = !loggedIn;
  if (loggedIn) {
    $('auth-message').textContent = `Signed in as ${data.session.user.email}`;
    await loadCourses();
    await loadStudents();
  }
}

$('login').onsubmit = async (e) => {
  e.preventDefault();
  const { error } = await supabase.auth.signInWithPassword({ email: $('email').value, password: $('password').value });
  if (error) return $('auth-message').textContent = error.message;
  await syncSession();
};

$('register').onclick = async () => {
  if ($('password').value.length < 6) return $('auth-message').textContent = 'Use at least 6 characters.';
  const { error } = await supabase.auth.signUp({ email: $('email').value, password: $('password').value });
  $('auth-message').textContent = error ? error.message : 'Account created. Sign in now.';
};

$('sign-out').onclick = async () => { await supabase.auth.signOut(); await syncSession(); };

$('student-form').onsubmit = async (e) => {
  e.preventDefault();
  const selected = courses.find(c => String(c.course_id) === $('course').value);
  const payload = {
    student_no: $('student-no').value.trim(),
    first_name: $('first-name').value.trim(),
    last_name: $('last-name').value.trim(),
    year_level: Number($('year-level').value),
    email: $('student-email').value.trim(),
    course: selected.course_code,
    course_id: selected.course_id
  };
  const { error } = editingId
    ? await supabase.from('students').update(payload).eq('student_id', editingId)
    : await supabase.from('students').insert([payload]);
  if (error) return $('message').textContent = error.message;
  editingId = null;
  e.target.reset();
  await loadStudents();
};

$('clear-form').onclick = () => { editingId = null; $('student-form').reset(); };
$('search').oninput = render;
$('refresh-list').onclick = loadStudents;

$('count').onclick = async () => {
  const id = $('course').value;
  if (!id) return $('report').textContent = 'Choose a course first.';
  const { data, error } = await supabase.rpc('count_students_by_course', { p_course_id: Number(id) });
  $('report').textContent = error ? error.message : `Students in this course: ${data}`;
};

syncSession();