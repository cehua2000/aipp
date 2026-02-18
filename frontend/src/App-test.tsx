import { BrowserRouter, Routes, Route } from 'react-router-dom';

function TestPage() {
  return (
    <div style={{ padding: 40, textAlign: 'center' }}>
      <h1>✨ AI创作平台</h1>
      <p>如果您看到这个页面，说明前端已正常加载</p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<TestPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
