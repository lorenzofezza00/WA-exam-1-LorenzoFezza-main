import { Card, Col, Container, Nav, Row, Button } from "react-bootstrap"
import { Link, Outlet, useParams, useNavigate } from "react-router-dom"
import { AddForm , EditForm} from "./FormPage"
import { PencilSquare, PlusCircle, Trash } from "react-bootstrap-icons"
import { Page } from "./Page";
import API from "../API";
import { useEffect, useState } from "react";
import { LoginForm } from "./Auth";

export function DefaultLayout(props) {
  const loggedIn = props.loggedIn;
  const user = props.user;
  let pages = props.pages;
  const navigate = useNavigate();
  const handleDeletePid = (pid) => {
    const filteredPages = pages.filter((p)=> p.pid != pid);
    props.setPages(filteredPages);
    API.deletePage(pid)
    .then(() => {  })
    .catch(() => {  });
    API.deleteBlocksByPid(pid)
    .then((b) => {console.log(b)  })
     .catch(() => {  });

    navigate('/');
  }

  if(!loggedIn || props.frontOffice){
    pages = pages.filter((p)=> p.isPublished() );
  }

  return <>    
    <Col sm={4} lg={3}>
      <Nav className="flex-column" style={{marginLeft: 10, marginTop:10}}>
        {
          pages.sort((a, b)=>a.comparePublicationDate(b.publicationDate)).map((p)=>{ return <>
              <Row style={{marginTop: 10}}>
                <Col sm={8}>
                <Nav.Link ><Link to={'/pages/' + p.pid} onClick={() => props.setEdit(true)}>{p.title}</Link></Nav.Link>
                </Col>
                <Col style={{textAlign:'right'}}>
                {
                  user && (p.isAuthor(user.email) || user.role === 'Admin') && loggedIn && props.edit  && !props.frontOffice && <> 
                  <Link to={'/pages/edit/'+p.pid}><PencilSquare onClick={() => props.setEdit(false)}/></Link> 
                  <Trash style={{marginLeft: 5}} onClick={()=>handleDeletePid(p.pid)}/> 
                  </>
                }
                </Col>
              </Row>
            </>
          })
        }
      </Nav>
      {
        user && props.edit && !props.frontOffice ?
        <><Col style={{textAlign: 'right', marginBottom:10}}><Link to={'/pages/add/'}><PlusCircle onClick={() => props.setEdit(false)}/></Link></Col></> : 
        <></>
      }
    </Col>
    <Col>
      <Container style={{marginTop: 40}}>
        <Outlet/>
      </Container>    
    </Col>
</>
}

export function MainLayout(props) {
  const {pid} = useParams();
  const defaultPage = props.pages && props.pages[0] ? props.pages.find((p)=> p.isPublished()) : null;
  const page = props.pages && props.pages[0] ? props.pages.find((p)=> p.pid == pid ) : null;
  return <>
    {
    pid && props.pages && props.pages[0] ? 
    <>
      {
        props.pages && page ?
        <Page page={page}/> :
        <></>
      }
    </> :
    <>
      {/* <p>Page</p>  */}
      {
        defaultPage ?
        <>
          <h1>Welcome in {props.title}</h1>
          <p>Manage your pages! </p>
          <p>Or see our published pages on the side</p>
          <Page page={props.pages.find((p)=> p.isPublished())}/>
        </>
        //<Page page={defaultPage} blocks={props.blocks} setBlocks={props.setBlocks}/>
        :
        <p>No published pages found, start to create !</p>
      }
    </>
    }
  </>
}

export function AddLayout(props) {
  const maxPage = props.pages && props.pages[0] ? props.pages.reduce((max, b)=> max.pid > b.pid ? max : b) : {pid: 1};
  const handleAddPage = (page) =>{    
    
    const newPage = {...page, pid: maxPage.pid+1}
    const newPages = [...props.pages, newPage]
    props.setPages(newPages);
    API.createPage(page)
    .then(() => {  })
    .catch(e => {  }); 
  }

  return <>
    {/* <p>AddLayout</p> */}
    <Card>
      <Card.Body>
        <AddForm users={props.users} user={props.user} 
        pid={maxPage.pid + 1} handleAddPage={handleAddPage}
        setEdit={props.setEdit}/>
      </Card.Body>
    </Card>
  </>
}


export function EditLayout(props) {

  const {pid} = useParams();
  const defaultPage = props.pages && props.pages[0] ? props.pages.find((p)=> p.isPublished()) : null;
  const page = props.pages && props.pages[0] ? props.pages.find((p)=> p.pid == pid ) : null;
  
  

  const handleEditPage = (page) =>{    
    const newPages = props.pages.map((p) => {        
      if(p.pid == page.pid){
        return page;        
      }
      else{
        return p;
      }
    });
    props.setPages(newPages);
    API.updatePage(page)
    .then(() => {  })
    .catch(e => {  });
  }

  return <>
    {
    pid && props.pages && props.pages[0] ? 
    <>
      <Card>
        <Card.Body>
          {/* <Card.Text>EditLayout</Card.Text> */}
          {/* <EditForm users={props.users} user={props.user} page={props.pages.filter((p)=> p.pid == pid )[0]}
          handleEditPage={handleEditPage}/> */}
          <EditForm users={props.users} user={props.user} page={page}
          handleEditPage={handleEditPage}
          setEdit={props.setEdit}/>
        </Card.Body>
      </Card>
    </> :
    <>
    </>
    }
  </>
}

export function LoginLayout(props) {
  return (
    <Row className="vh-100">
      <Col md={12} className="below-nav">
        <LoginForm login={props.login} />
      </Col>
    </Row>
  );
}

export function NotFoundLayout() {
  return(
      <>
        <h2>This is not the route you are looking for!</h2>
        <Link to="/">
          <Button variant="primary">Go Home!</Button>
        </Link>
      </>
  );
}