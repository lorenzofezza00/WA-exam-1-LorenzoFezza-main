import { Form, Row, Col, Card, Button, DropdownButton, Dropdown, ButtonGroup, Image } from "react-bootstrap"
import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import API from "../API"
import { CheckCircle, ChevronDown, ChevronUp, PencilSquare, Trash, XCircle } from "react-bootstrap-icons"
import { Block } from "../tables"

export function AddBlocksForm(props) {
  const pid = props.pid;
  const [type, setType] = useState('header');
  const show = props.show;
  const setShow = props.setShow;
  let block = {pid: pid, type: type};

  return <>
    {/* <p>AddBlocksForm</p> */}
    {/* <DropDownType block={block} handleType={handleType}/> */}
    {
      !show ? <>
      <Row>
        <Col>
          <DropdownButton 
            style={{width:100}}
            as={ButtonGroup}
            key={type}
            id={`dropdown-variants-${type}`}
            title={type}>
            <Dropdown.Item eventKey="1" onClick={()=>{setType('header')}}>header</Dropdown.Item>
            <Dropdown.Item eventKey="2" onClick={()=>{setType('paragraph')}}>paragraph</Dropdown.Item>
            <Dropdown.Item eventKey="3" onClick={()=>{setType('image')}}>image</Dropdown.Item>
          </DropdownButton>
        </Col>
        <Col>
          <FormByType type={type} block={block} setShow={setShow} handleAddBlock={props.handleAddBlock}/>
        </Col>
      </Row>
      </> : <></>
    }
    
  </>
}

export function EditBlockForm(props) {
  const block = props.block;
  const [show, setShow] = useState(false);
  const type = block.type;

  return <>
    <Row>
      {
        show ? 
        <>
          <Col>
            <FormByType type={type} block={block} setShow={setShow} handleEdit={props.handleEdit}/>
          </Col>
        </>
        :
        <>
          <Col style={{textAlign: 'right'}}>
            <PencilSquare onClick={()=>setShow(true)}/>
            <Trash onClick={()=> props.handleDelete(block)}/>
          </Col>
        </>
      }
      <Col style={{textAlign: 'right'}}>
        <ChevronUp onClick={()=>{setShow(false); props.handlePosition(block, -1)}} />
        <ChevronDown onClick={()=>{setShow(false); props.handlePosition(block, 1)}} />
      </Col>
    </Row>
  </>
}

function FormByType(props){
  //const [content, setContent] = useState(props.block ? props.block.content : '');
  const [content, setContent] = useState('');
  const {type, block, handleEdit, setShow, handleAddBlock} = props;
  let upd = block;

  switch (type) {
    case 'header':
      return <>
      <Row>
        <Col>
          <Form.Group>
            <Form.Control type="text" value={content} onChange={event => setContent(event.target.value)}></Form.Control>
          </Form.Group>
        </Col>
        <Col>
          <ButtonGroup sm={1}>
            <CheckCircle onClick={()=>{if(content.trim()!==''){upd.content = content; handleEdit? setShow(false) : setShow(true);
              handleEdit ? props.handleEdit(upd) : handleAddBlock(upd)}}}/>
            <XCircle onClick={()=> handleEdit? setShow(false) : setShow(true) }/>
          </ButtonGroup>
        </Col>
      </Row>
      </>
      break;
    case 'paragraph':
      return <>
        <Row>
          <Col>
            <Form.Group>
              <Form.Control type="text" value={content} onChange={event => setContent(event.target.value)}></Form.Control>
            </Form.Group>
          </Col>
          <Col>
            <ButtonGroup sm={1}>
              <CheckCircle onClick={()=>{if(content.trim()!==''){upd.content = content; handleEdit? setShow(false) : setShow(true);
                handleEdit ? props.handleEdit(upd) : handleAddBlock(upd)}}}/>
              <XCircle onClick={()=> handleEdit? setShow(false) : setShow(true) }/>
            </ButtonGroup>
          </Col>
        </Row>
      </>
      break;
    case 'image':
      return <>
        <Row>
          <Col>
            <DropdownButton 
              as={ButtonGroup}
              title={content}
              style={{marginRight: 20 }}>
              <Dropdown.Item eventKey="1" onClick={() => setContent('1.png')}><Image src={`../../images/1.png`} style={{width: 80, margin:2}} /></Dropdown.Item>
              <Dropdown.Item eventKey="2" onClick={() => setContent('2.png')}><Image src={`../../images/2.png`} style={{width: 80, margin:2}} /></Dropdown.Item>
              <Dropdown.Item eventKey="3" onClick={() =>setContent('3.png')}><Image src={`../../images/3.png`} style={{width: 80, margin:2}} /></Dropdown.Item>
              <Dropdown.Item eventKey="4" onClick={() =>setContent('4.png')}><Image src={`../../images/4.png`} style={{width: 80, margin:2}} /></Dropdown.Item>
              <Dropdown.Item eventKey="5" onClick={() =>setContent('5.png')}><Image src={`../../images/5.png`} style={{width: 80, margin:2}} /></Dropdown.Item>
              <Dropdown.Item eventKey="6" onClick={() =>setContent('6.png')}><Image src={`../../images/6.png`} style={{width: 80, margin:2}} /></Dropdown.Item>
            </DropdownButton>
            <ButtonGroup sm={1}>
              <CheckCircle onClick={()=>{upd.content = content; handleEdit? setShow(false) : setShow(true);
                  handleEdit ? props.handleEdit(upd) : handleAddBlock(upd)}}/>
              <XCircle onClick={()=> handleEdit? setShow(false) : setShow(true) }/>
            </ButtonGroup>
          </Col>
        </Row>
      </>
      break;
    default:
      break;
  }
}

function DropDownType(props){
  let block = props.block;
  return <>
    <DropdownButton 
      as={ButtonGroup}
      key={props.block.type}
      id={`dropdown-variants-${props.block.type}`}
      title={props.block.type}>
      <Dropdown.Item eventKey="1" onClick={()=>{block.type ='header'; props.handleType(block)}}>header</Dropdown.Item>
      <Dropdown.Item eventKey="2" onClick={()=>{block.type ='paragraph'; props.handleType(block)}}>paragraph</Dropdown.Item>
      <Dropdown.Item eventKey="3" onClick={()=>{block.type ='image'; props.handleType(block)}}>image</Dropdown.Item>
    </DropdownButton>
  </>
}