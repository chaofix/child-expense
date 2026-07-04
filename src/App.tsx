import { HashRouter, Route, Routes } from 'react-router-dom';

// מסך זמני — סוכני הפיצ'רים יחליפו את זה במסכים האמיתיים.
function HomePlaceholder() {
  return <h1>שלום</h1>;
}

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePlaceholder />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
