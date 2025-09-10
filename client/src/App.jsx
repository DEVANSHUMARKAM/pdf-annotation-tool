import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Container, CssBaseline } from '@mui/material';
import PdfUpload from './components/PdfUpload';
import ExecutivePage from './components/ExecutivePage';

function App() {
  return (
    <Router>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            PDF Mapper
          </Typography>
          <Button color="inherit" component={Link} to="/">Mapping Page</Button>
          <Button color="inherit" component={Link} to="/executive">Executive Page</Button>
        </Toolbar>
      </AppBar>
      <Container component="main" sx={{ mt: 4, mb: 4 }}>
        <Routes>
          <Route path="/" element={<PdfUpload />} />
          <Route path="/executive" element={<ExecutivePage />} />
        </Routes>
      </Container>
    </Router>
  );
}

export default App;