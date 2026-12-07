import { Navigate, Route, Routes } from 'react-router-dom';

import { PROJECT_GROUPS } from '@/data/projects';
import Home from '@/pages/Home';
import ProjectDetail from '@/pages/ProjectDetail';

// One long page (/) plus a case study per project. The old page URLs
// redirect to their section of the long page so shared links keep working.

function App() {
  return (
    <div className='relative h-screen w-screen overflow-hidden bg-white'>
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/me' element={<Navigate replace to='/#about' />} />
        <Route path='/projects' element={<Navigate replace to='/#work' />} />
        {/* Group pages (static paths outrank /projects/:id) */}
        {PROJECT_GROUPS.map((g) => (
          <Route key={g.slug} path={`/projects/${g.slug}`} element={<Navigate replace to={`/#work-${g.slug}`} />} />
        ))}
        <Route path='/projects/:id' element={<ProjectDetail />} />
        <Route path='/skills' element={<Navigate replace to='/#stack' />} />
        <Route path='/contact' element={<Navigate replace to='/#contact' />} />
        <Route path='*' element={<Navigate replace to='/' />} />
      </Routes>
    </div>
  );
}

export default App;
