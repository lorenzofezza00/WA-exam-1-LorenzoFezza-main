import { Form, Row, Button, ButtonGroup, Card, Col, DropdownButton, Dropdown } from "react-bootstrap"
import { useState, useEffect } from "react"
import { useNavigate, Link, useResolvedPath, useParams } from "react-router-dom"
import { AddBlocksForm, EditBlockForm } from "./FormBlocks"
import API from "../API.js";
import { EyeSlash, PlusCircle } from "react-bootstrap-icons";
import { Block, ImgNames, Page } from "../tables";
import dayjs from "dayjs";

export function AddForm(props) {
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState(props.user ? props.user.email : '');
  const [creationDate, setCreationDate] = useState(dayjs().format('YYYY/MM/DD'));
  const [publicationDate, setPublicationDate] = useState(null);
  const [blocks, setBlocks] = useState([new Block(0, props.pid, 'header', 'Default Header', 0), new Block(1, props.pid, 'paragraph', 'Default Paragraph', 1)]);

  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    //console.log(blocks);
    if (title.trim()!==''){

      blocks.forEach(b => API.createBlock(b)
      .then((m) => {console.log(m)  })
      .catch(e => {  })
      );

      // String.trim() method is used for removing leading and ending whitespaces from the title.
      const page = new Page(props.pid, title.trim(), email.trim(), creationDate, publicationDate);
      props.handleAddPage(page);
      navigate('/pages/'+page.pid);
    }
  }

  const handlePosition = (block, direction) => {
    console.log(block.type + ' ' + block.position)
    if(direction === +1) {
      console.log('down');
      console.log(blocks);
      let down = blocks.filter(b=>b.position > block.position);
      down = down.length >= 1 ? down.reduce((min, b) => min.position < b.position ? min : b) : null;
      if (down){
        console.log(down.type + ' ' + down.position)
        let up = block;
        let tmp = up.position;
        up.position = down.position;
        down.position = tmp;
        const updatedBlocks = blocks.map(b =>{
          if (b.bid === up.bid){
            return up;
          }
          else{
            if (b.bid === down.bid){
              return down;
            }
            else{ return b ;}
          }
        });
        setBlocks(updatedBlocks);
      }
    }
    else{
      if(direction === -1) {
        console.log('up');
        console.log(blocks);
        let up = blocks.filter(b => b.position < block.position );
        console.log(up)
        up = up.length>=1 ? up.reduce((max, b)=> max.position > b.position ? max : b) : null;
        if (up){
          console.log(up.type + ' ' + up.position)
          let down = block;
          let tmp = up.position;
          up.position = down.position;
          down.position = tmp;
          const updatedBlocks = blocks.map(b =>{
            if (b.bid === up.bid){
              return up;
            }
            else{
              if (b.bid === down.bid){
                return down;
              }
              else{ return b ;}
            }
          });
          setBlocks(updatedBlocks);
        }
      }
    }
  }

  const handleEdit = (newBlock, newContent) => {
    const updatedBlocks = blocks.map(b =>{
      if (b.bid === newBlock.bid){
        if(newBlock.type ==='image' && !ImgNames.find(n=> n === newBlock.content))
          newBlock.content = ImgNames[0];
        return newBlock;
      }
      else{ return b ;}
    });
    setBlocks(updatedBlocks);
  }

  const handleDelete = (block) => {
    if(checkDel(block)){
      const newBlocks = blocks.filter(b => b.bid !== block.bid)
      setBlocks(newBlocks);
    }
  }

  const checkDel = (block) => {
    const headers = blocks.filter(b => b.type === 'header');
    const paragraph = blocks.filter(b => b.type === 'paragraph');
    const image = blocks.filter(b => b.type === 'image');
    switch (block.type) {
      case 'header':
        if (headers.length > 1) return true;
        else return false;
        break;
      case 'paragraph':
        if (paragraph.length > 1 || image.length >= 1) return true;
        else return false;
        break;
      case 'image':
        if (paragraph.length >= 1 || image.length > 1) return true;
        else return false;
        break;
      default:
        return false;
        break;
    }
  }

  const handleAddBlock = (block) => {
    const maxP = blocks.reduce((max, b)=> max.position > b.position ? max : b);
    const maxBid = blocks.reduce((max, b)=> max.bid > b.bid ? max : b);
    if(block.type ==='image' && !ImgNames.find(n=> n === block.content))
      block.content = ImgNames[0];
    let newBlock = new Block(Number(maxBid.bid)+1,block.pid, block.type, block.content, Number(maxP.position)+1);
    const newBlocks = [...blocks, newBlock];
    setBlocks(newBlocks);
  }
  
  const [showAdd, setShowAdd] = useState(true);
  const [add, setAdd] = useState(false);

  return <>
    {/* <p>Add Form</p> */}
    {/* to edit page infos */}
    <Form onSubmit={handleSubmit}>
      <Row>
        <Col>
          <Form.Group>
            <Form.Label>Title</Form.Label>
            <Form.Control type="text" value={title} onChange={event => setTitle(event.target.value)} required></Form.Control>
          </Form.Group>
        </Col>
        <Col>
          <Form.Group>
            <Form.Label>Creation Date</Form.Label>
            <Form.Control type="date" value={creationDate} disabled ></Form.Control>
          </Form.Group>
        </Col>
        <Col>
          <Form.Group>
            <Form.Label>Publication Date</Form.Label>
            <Form.Control type="date" value={publicationDate} onChange={event => setPublicationDate(event.target.value)}></Form.Control>
            <Col style={{textAlign: 'right'}}><EyeSlash style={{textAlign: 'right'}} onClick={()=>setPublicationDate(null)}>Set Draft</EyeSlash></Col>
          </Form.Group>
        </Col>
        <Col>
          <Form.Group>
            <Form.Label>Author</Form.Label>
            {
              props.user && props.user.role === 'Admin' ?
              //<><Form.Control type="text" value={email} onChange={event => setEmail(event.target.value)}></Form.Control></>:
              <>
                <DropdownButton 
                  style={{width:100, display:'block'}}
                  as={ButtonGroup}
                  key={email}
                  id={`dropdown-variants-${email}`}
                  title={email}
                  value={email}>
                    {
                      props.users.map(u =>{
                        return <>
                          <Dropdown.Item onClick={()=>{setEmail(u.email)}}>{u.email}</Dropdown.Item>
                        </>
                      })
                    }
                </DropdownButton>
              </> :
              <><Form.Control type="text" value={email} disabled></Form.Control></>
            }
          </Form.Group>
        </Col>
      </Row>
      {/* to edit blocks infos */}
      <Row style={{marginTop:10}}>
        { 
          ( blocks && blocks.length>0 ) ?
            blocks.sort((a, b)=>a.position - b.position).map((b)=>{
              if(b.type === 'image'){
                return <>
                <Row style={{marginTop:10}}>
                  <Col>
                    {/* <Card.Text>
                      {b.bid}
                    </Card.Text> */}
                    <Card.Img src={`../../images/${b.content}`} style={{width: 200, margin:10}}>
                    </Card.Img>
                  </Col>
                  <Col>
                    <EditBlockForm block={b} handlePosition={handlePosition} handleEdit={handleEdit} handleDelete={handleDelete}/>
                  </Col>
                </Row>
                </>
              }
              if (b.type === 'header') {
                return <>
                <Row style={{marginTop:10}}>
                  <Col>
                    {/* <Card.Header>
                      {b.bid + ' ' + b.content}
                    </Card.Header> */}
                    <Card.Header>
                      {b.content}
                    </Card.Header>
                  </Col>
                  <Col>
                    <EditBlockForm block={b} handlePosition={handlePosition} handleEdit={handleEdit} handleDelete={handleDelete}/>
                  </Col>
                </Row>
              </>  
              }
              if (b.type === 'paragraph') {
                return <>
                  <Row style={{marginTop:10}}>
                    <Col>
                      {/* <Card.Text>
                        {b.bid + ' ' + b.content}
                      </Card.Text> */}
                      <Card.Text>
                        {b.content}
                      </Card.Text>
                    </Col>
                    <Col>
                      <EditBlockForm block={b} handlePosition={handlePosition} handleEdit={handleEdit} handleDelete={handleDelete}/>
                    </Col>
                  </Row>
                </>
              }
            })
          :
            <p>Block not found</p>
        }
      </Row>
      {/* to add a block */}
      <Row style={{marginTop:10}}>
        {
          showAdd ?
          <PlusCircle onClick={()=>{setAdd(true); setShowAdd(false)}} style={{marginTop:30}} /> :
          <AddBlocksForm pid={props.pid} blocks={blocks} setBlocks={setBlocks} show={showAdd} setShow={setShowAdd} handleAddBlock={handleAddBlock}/>
        }
      </Row>
      <ButtonGroup style={{marginTop:10}}>
        <Button className="mb-3" variant="primary" type="submit" onClick={()=>{props.setEdit(true)}}>Save</Button>
        &nbsp;
        <Link className="btn btn-danger mb-3" to={'/'} onClick={()=>{props.setEdit(true)}}> Cancel </Link>
      </ButtonGroup>
    </Form>
  </>
}

export function EditForm(props) {
  const {pid} = useParams();
  const [title, setTitle] = useState(props.page ? props.page.title : '')
  const [email, setEmail] = useState(props.page ? props.page.email : '')
  const [creationDate, setCreationDate] = useState(props.page ? dayjs(props.page.creationDate).format('YYYY/MM/DD'): dayjs())
  const [publicationDate, setPublicationDate] = useState(props.page ? dayjs(props.page.publicationDate).format('YYYY/MM/DD') : null)
  const [blocks, setBlocks] = useState([]);
  const [blocksToEdit, setBlocksToEdit] = useState([]);
  const [blocksToDelete, setBlocksToDelete] = useState([]);
  const [blocksToAdd, setBlocksToAdd] = useState([]);

  useEffect(() => {
      API.listBlocks(pid)            
      .then(blocks => {

        setBlocks(blocks);
      }).catch(e => {
        console.log(e);           
      });
  }, [pid]);
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    if (title.trim()!==''){
      console.log(blocksToAdd)
      blocksToAdd.forEach(b => 
      {
        API.createBlock(b)
        .then((bid) => {
          //for each block added, check if you edited or deleted it later, because the
          //tmp bid is changed
          const bte = blocksToEdit.map(block => {
            if(block.bid === b.bid ){
              //console.log('UPD : tmp: ' + block.bid + ', ' + 'curr: ' + Number(bid))
              block.bid = Number(bid);
            }
            return block;
          });
          setBlocksToEdit(bte);
        })
        .catch(e => {  })
      });
      console.log(blocksToEdit)
      blocksToEdit.forEach(b=> API.updateBlock(b)
      .then(() => {  })
      .catch(e => {  })
      );
      console.log(blocksToDelete)
      blocksToDelete.forEach(b =>
      {
      API.deleteBlocksByBidPid(b.bid, b.pid)
      .then(() => {  })
      .catch(e => {  })}
      );

      // String.trim() method is used for removing leading and ending whitespaces from the title.
      //const page = {...props.page, "title": title.trim(), "email": email.trim() }
      const page = new Page(props.page.pid, title.trim(), email.trim(), creationDate, publicationDate);
      props.handleEditPage(page);
      navigate('/pages/'+page.pid);
    }
  }

  const handlePosition = (block, direction) => {
    console.log(block.type + ' ' + block.position)
    if(direction === +1) {
      console.log('down');
      console.log(blocks);
      let down = blocks.filter(b=>b.position > block.position);
      down = down.length >= 1 ? down.reduce((min, b) => min.position < b.position ? min : b) : null;
      if (down){
        console.log(down.type + ' ' + down.position)
        let up = block;
        let tmp = up.position;
        up.position = down.position;
        down.position = tmp;
        const updatedBlocks = blocks.map(b =>{
          if (b.bid === up.bid){
            return up;
          }
          else{
            if (b.bid === down.bid){
              return down;
            }
            else{ return b ;}
          }
        });
        setBlocks(updatedBlocks);
        blockToEditUpdate(up);
        blockToEditUpdate(down);
      }
    }
    else{
      if(direction === -1) {
        console.log('up');
        console.log(blocks);
        let up = blocks.filter(b => b.position < block.position );
        console.log(up)
        up = up.length>=1 ? up.reduce((max, b)=> max.position > b.position ? max : b) : null;
        if (up){
          console.log(up.type + ' ' + up.position)
          let down = block;
          let tmp = up.position;
          up.position = down.position;
          down.position = tmp;
          const updatedBlocks = blocks.map(b =>{
            if (b.bid === up.bid){
              return up;
            }
            else{
              if (b.bid === down.bid){
                return down;
              }
              else{ return b ;}
            }
          });
          setBlocks(updatedBlocks);
          blockToEditUpdate(up);
          blockToEditUpdate(down);
        }
      }
    }
  }

  const blockToEditUpdate = (upd) => {
    let updB;
    const notUpdated = blocksToEdit.find(b=> b.bid === upd.bid);
    if (notUpdated) {
      //update it
      updB = blocksToEdit.map(b =>{
        if (b.bid === upd.bid){
          return upd;
        }
        else{ return b ;}
      });
    }
    else {
      //add it to updated
      updB = [...blocksToEdit, upd];
    }
    setBlocksToEdit(updB);
  }

  const handleEdit = (newBlock, newContent) => {
    const updatedBlocks = blocks.map(b =>{
      if (b.bid === newBlock.bid){
        if(newBlock.type ==='image' && !ImgNames.find(n=> n === newBlock.content))
          newBlock.content = ImgNames[0];
        return newBlock;
      }
      else{ return b ;}
    });
    blockToEditUpdate(newBlock);
    setBlocks(updatedBlocks);
  }

  const handleDelete = (block) => {
    const addRem = blocksToAdd.find(b=> b.bid === block.bid);
    const editRem = blocksToEdit.find(b=> b.bid === block.bid);
    //if i can delete it
    if(checkDel(block)){
      //if i added to the add list remove from add list and don't add to the delete list
      if(addRem){
        const updAddList = blocksToAdd.filter(b => b.bid !== block.bid);
        setBlocksToAdd(updAddList);
        //if added and than updated
        if(editRem){
          const updEditList = blocksToEdit.filter(b => b.bid !== block.bid);
          setBlocksToEdit(updEditList);
        }
      }
      //else (if the block is not new) and it was updated, I remove it from the update list and I put it in the delete list
      else {
        if(editRem){
          const updEditList = blocksToEdit.filter(b => b.bid !== block.bid);
          setBlocksToEdit(updEditList);
          setBlocksToDelete([...blocksToDelete, block]);
        }
        //else (if the block is not new) and it was not updated, remove it regularly adding it to the delete list
        else {
          setBlocksToDelete([...blocksToDelete, block]);
        }
      }
      const newBlocks = blocks.filter(b => b.bid !== block.bid);
      setBlocks(newBlocks);
    }
  }

  const checkDel = (block) => {
    const headers = blocks.filter(b => b.type === 'header');
    const paragraph = blocks.filter(b => b.type === 'paragraph');
    const image = blocks.filter(b => b.type === 'image');
    switch (block.type) {
      case 'header':
        if (headers.length > 1) return true;
        else return false;
        break;
      case 'paragraph':
        if (paragraph.length > 1 || image.length >= 1) return true;
        else return false;
        break;
      case 'image':
        if (paragraph.length >= 1 || image.length > 1) return true;
        else return false;
        break;
      default:
        return false;
        break;
    }
  }

  const handleAddBlock = (block) => {
    const maxP = blocks.reduce((max, b)=> max.position > b.position ? max : b);
    const maxBid = blocks.reduce((max, b)=> max.bid > b.bid ? max : b);
    if(block.type ==='image' && !ImgNames.find(n=> n === block.content))
      block.content = ImgNames[0];
    let newBlock = new Block(Number(maxBid.bid)+1,block.pid, block.type, block.content, Number(maxP.position)+1);
    const newBlocks = [...blocks, newBlock];
    setBlocksToAdd([...blocksToAdd, newBlock]);
    setBlocks(newBlocks);
  }
  
  const [showAdd, setShowAdd] = useState(true);
  const [add, setAdd] = useState(false);

  return <>
    {/* <p>EditForm</p> */}
    {/* to edit page infos */}
    {props.page ? <>
      <Form onSubmit={handleSubmit}>
      <Row>
        <Col>
          <Form.Group>
            <Form.Label>Title</Form.Label>
            <Form.Control type="text" value={title} onChange={event => setTitle(event.target.value)} required></Form.Control>
          </Form.Group>
        </Col>
        <Col>
          <Form.Group>
            <Form.Label>Creation Date</Form.Label>
            <Form.Control type="date" value={creationDate} disabled ></Form.Control>
          </Form.Group>
        </Col>
        <Col>
          <Form.Group>
            <Form.Label>Publication Date</Form.Label>
            <Form.Control type="date" value={publicationDate} onChange={event => setPublicationDate(event.target.value)}></Form.Control>
            <Col style={{textAlign: 'right'}}><EyeSlash style={{textAlign: 'right'}} onClick={()=>setPublicationDate(null)}>Set Draft</EyeSlash></Col>
          </Form.Group>
        </Col>
        <Col>
          <Form.Group>
            <Form.Label>Author</Form.Label>
            {
              props.user && props.user.role === 'Admin' ?
              //<><Form.Control type="text" value={email} onChange={event => setEmail(event.target.value)}></Form.Control></>:
              <>
                <DropdownButton 
                  style={{width:100, display:'block'}}
                  as={ButtonGroup}
                  key={email}
                  id={`dropdown-variants-${email}`}
                  title={email}
                  value={email}>
                    {
                      props.users.map(u =>{
                        return <>
                          <Dropdown.Item onClick={()=>{setEmail(u.email)}}>{u.email}</Dropdown.Item>
                        </>
                      })
                    }
                </DropdownButton>
              </>
              :
              <><Form.Control type="text" value={email} disabled></Form.Control></>
            }
          </Form.Group>
        </Col>
      </Row>
      {/* to edit blocks infos */}
      <Row style={{marginTop: 10}}>
      { 
        ( blocks && blocks.length>0 ) ?
          blocks.sort((a, b)=>a.position - b.position).map((b)=>{
            if(b.type === 'image'){
              return <>
              <Row style={{marginTop:10}}>
                <Col>
                  {/* <Card.Text>
                    {b.bid}
                  </Card.Text> */}
                  <Card.Img src={`../../images/${b.content}`} style={{width: 200, margin:10}}>
                  </Card.Img>
                </Col>
                <Col>
                  <EditBlockForm block={b} handlePosition={handlePosition} handleEdit={handleEdit} handleDelete={handleDelete}/>
                </Col>
                </Row>
              </>
            }
            if (b.type === 'header') {
              return <>
              <Row style={{marginTop:10}}>
                <Col>
                  {/* <Card.Header>
                    {b.bid + ' ' + b.content}
                  </Card.Header> */}
                  <Card.Header>
                    {b.content}
                  </Card.Header>
                </Col>
                <Col>
                  <EditBlockForm block={b} handlePosition={handlePosition} handleEdit={handleEdit} handleDelete={handleDelete}/>
                </Col>
                </Row>
              </>  
            }
            if (b.type === 'paragraph') {
              return <>
              <Row style={{marginTop:10}}>
                <Col>
                  {/* <Card.Text>
                    {b.bid + ' ' + b.content}
                  </Card.Text> */}
                  <Card.Text>
                    {b.content}
                  </Card.Text>
                </Col>
                <Col>
                  <EditBlockForm block={b} handlePosition={handlePosition} handleEdit={handleEdit} handleDelete={handleDelete}/>
                </Col>
                </Row>
              </>
            }
          }) 
        :
          <p>Block not found</p>
        }
      </Row>
        {/* to add a block */}
      <Row style={{marginTop:10}}>
        {
          showAdd ?
          <PlusCircle onClick={()=>{setAdd(true); setShowAdd(false)}} /> :
          <AddBlocksForm pid={props.page.pid} blocks={blocks} setBlocks={setBlocks} show={showAdd} setShow={setShowAdd} handleAddBlock={handleAddBlock}/>
        }
      </Row>
      <ButtonGroup style={{marginTop:10}}>
        <Button className="mb-3" variant="primary" type="submit" onClick={()=>{props.setEdit(true)}}>Save</Button>
        &nbsp;
        <Link className="btn btn-danger mb-3" to={'/'} onClick={()=>{props.setEdit(true)}}> Cancel </Link>
      </ButtonGroup>
    </Form>

    </> : <></>}
    
  </>
}
