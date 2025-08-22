import { PencilSquare, CheckCircle, XCircle } from 'react-bootstrap-icons';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Form, Navbar, Row, Col, Button, ButtonGroup } from 'react-bootstrap';
import API from '../API';
import { LoginButton, LogoutButton } from './Auth';

export function Navigation(props) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState(props.title);

  return <>
    <Navbar bg="primary" expand="sm" variant="dark" fixed="top" className="navbar-padding" 
    style={{display:'block', position: 'relative', zIndex: 1}}>
      <Row>
        <Col>
          <Link to="/">
            <Navbar.Brand style={{marginLeft:40}}>{props.title}</Navbar.Brand>
          </Link>
          {
            props.user && props.user.role === 'Admin' && !props.frontOffice ? 
              <><PencilSquare style={{color:'white'}} onClick={()=>{setShowForm(true);}}/></> : 
              <></>
          }
        </Col>
        <Col>
          {
            showForm ?
            <>
            <Row>
              <Col>
                <Form>
                  <Form.Group>
                    <Form.Control type="text" value={title} onChange={event => setTitle(event.target.value)}></Form.Control>
                  </Form.Group>
                </Form>
              </Col>
              <Col>
                <CheckCircle style={{color:'white'}} onClick={()=>{setShowForm(false); props.handleTitle(title)}}/>       
                <XCircle style={{color:'white', marginLeft: 5}} onClick={()=>setShowForm(false)}/>
              </Col>
            </Row>
            </> :
            <></>
          }
        </Col>
        {props.edit &&
        <Col style={{textAlign: 'right', marginRight:20}}>
          <Form className="mx-2">
            {
              props.loggedIn ? <>
                <Link to={'/'} onClick={()=>{setShowForm(false);}}>
                  <LogoutButton logout={props.logout} />
                </Link> 
                {
                  props.frontOffice ? 
                  <><Button style={{marginLeft:10}} variant="outline-light" onClick={()=>props.setFrontOffice(false)}>Front-Office</Button></> :
                  <><Button style={{marginLeft:10}} variant="outline-light" onClick={()=>props.setFrontOffice(true)}>Back-Office</Button></>
                }
              </>
              :
              <>
                <LoginButton />
                <Button style={{marginLeft:10}} variant="outline-light">Front-Office</Button>
              </>
              
            }
          </Form>
        </Col>}
      </Row>
    </Navbar>
  </>
}

