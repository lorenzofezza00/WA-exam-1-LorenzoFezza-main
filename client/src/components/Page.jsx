import {Card, Image, Row, Col} from "react-bootstrap";import dayjs from 'dayjs';
import {useEffect, useState} from "react";
import API from "../API.js";

export function Page(props) {
  const page = props.page;
  const [blocks, setBlocks] = useState([]);
  useEffect(() => {
    if (props.page.pid){
      API.listBlocks(props.page.pid)            
      .then(blocks => {
        setBlocks(blocks);
      }).catch(e => {
        console.log(e);           
      });
    }
  }, [page]);

    return<>{
      page ? 
      <>
        <Card>
          <Card.Body>
            <Row>
              <Col lg={4} sm={7}>
                <Card.Title>{page.title}</Card.Title>
                <Row>
                  <Col>
                    <Card.Text style={{textAlign:"right"}}>{page.creationDate}</Card.Text>
                  </Col>
                  <Col>
                    <Card.Text style={{textAlign:"right"}}>{dayjs(page.publicationDate).isValid() ? page.publicationDate + (page.isPublished() ? ' Published' : ' Scheduled')  : 'Draft'}</Card.Text>
                  </Col>
                </Row>
              </Col>
              <Col>
                <Card.Text style={{textAlign:"right"}}>{page.email}</Card.Text>
              </Col>
            </Row>
            { 
              ( blocks && blocks.length>0 ) ?
                blocks.sort((a, b)=>a.position - b.position).map((b)=>{
              if(b.type === 'image'){
                return <>
                  <Card.Img src={`../../images/${b.content}`} style={{width: 200, margin:10, marginTop:10}}>
                  </Card.Img>
                </>
              }
              if (b.type === 'header') {
                return <>
                <Card.Header style={{marginTop:10}}>
                    {b.content}
                </Card.Header></>
              }
              if (b.type === 'paragraph') {
                return <>
                <Card.Text style={{marginTop:10}}>
                    {b.content}
                </Card.Text></>
              }
              })  :
              <p>Block not found</p>
            }     
          </Card.Body>
        </Card>
      </>
      :
      <p>Page not found</p>
    }
  </>
}