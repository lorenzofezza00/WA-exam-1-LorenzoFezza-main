// react
import { React, useState, useEffect, useContext } from 'react';
// bootstrap
import 'bootstrap/dist/css/bootstrap.min.css';
import { Button, Col, Container, Row } from 'react-bootstrap';

//bootstrap icons
//import {  } from 'bootstrap-icons'

// router
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';

// components
import { Navigation } from './components/Navigation';
import { DefaultLayout, NotFoundLayout, MainLayout, AddLayout, EditLayout, LoginLayout } from './components/Layout'
// API
import API from './API';

function App() {

  const [pages, setPages] = useState([]);
  const [loggedIn, setLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [title, setTitle] = useState('');

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        //const user = await API.getUserInfo();  // here you have the user info, if already logged in
        
        API.listPages()
        .then(pages => {
          setPages(pages);
          //setDirty(false);
        })
        .catch(e => { 
          setLoading(false);
          //handleErrors(e); //setDirty(false); 
        } );

        API.getTitle()
        .then(title => setTitle(title))
        .catch(e => {setLoading(false)});

        API.getUsers()
        .then(u => {
          setUsers(u)})
        .catch(e => {setLoading(false)});
        
        setUser(user);
        //setLoggedIn(true); 
        setLoading(false);
      } catch (err) {
        //handleErrors(err); // mostly unauthenticated user, thus set not logged in
        setUser(null);
        //setLoggedIn(false); 
        setLoading(false);
      }
    };
    init();
  }, []);  // This useEffect is called only the first time the component is mounted.

  const handleTitle = (title) => {
    setTitle(title);
    const t = {"title": title.trim()};
    API.updateTitle(t).then(() => {  })
    .catch(e => { console.log(e) });
  }

  const handleLogin = async (credentials) => {
    try {
      const user = await API.logIn(credentials);
      setUser(user);
      setLoggedIn(true);
    } catch (err) {
      // error is handled and visualized in the login form, do not manage error, throw it
      throw err;
    }
  };

  const handleLogout = async () => {
    await API.logOut();
    setLoggedIn(false);
    // clean up everything
    setUser(null);
  };

  const [edit, setEdit] = useState(true);
  const [frontOffice, setFrontOffice] = useState(true);
  
  return <>
    <BrowserRouter>
      <Container fluid className="App">
        <Row>
          <Navigation title={title} handleTitle={handleTitle} setFrontOffice={setFrontOffice}
          frontOffice={frontOffice}
          logout={handleLogout} user={user} loggedIn={loggedIn} edit={edit}/>
        </Row>
        <Row>
          <Routes>
            <Route path='/' element={<DefaultLayout pages={pages} loggedIn={loggedIn} user={user} 
                                                    setPages={setPages} edit={edit} setEdit={setEdit} 
                                                    frontOffice={frontOffice} setFrontOffice={setFrontOffice}/>}>
              <Route index element={<MainLayout pages={pages} title={title}/>} />
              <Route path='pages/:pid' element={<MainLayout pages={pages} blocks={blocks} title={title} setBlocks={setBlocks}/>}/>
              <Route path='pages/add' element={<AddLayout users={users} user={user} pages={pages} setPages={setPages} setEdit={setEdit}/>}/>
              <Route path='pages/edit/:pid' element={<EditLayout users={users} user={user} pages={pages} setPages={setPages} blocks={blocks} setBlocks={setBlocks} setEdit={setEdit}/>}/>
              <Route path="/login" element={!loggedIn ? <LoginLayout login={handleLogin} /> : <Navigate replace to='/' />} />
              <Route path="*" element={<NotFoundLayout />} />
            </Route>
          </Routes>
        </Row>
      </Container>
    </BrowserRouter>
  </>
}

export default App
