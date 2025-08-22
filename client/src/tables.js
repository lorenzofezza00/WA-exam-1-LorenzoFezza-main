'use strict';
import dayjs from 'dayjs';


function Page(pid, title, email, creationDate, publicationDate) {
  this.pid = pid;
  this.title = title;    
  this.email = email;
  this.creationDate = dayjs(creationDate).format("YYYY-MM-DD");    
  this.publicationDate = publicationDate == undefined ? '' : dayjs(publicationDate).format("YYYY-MM-DD");
  this.toString = () => this.text +  ' by ' + this.author ;
  this.isPublished = () => {return this.publicationDate != undefined && dayjs(this.publicationDate).isBefore(dayjs())};
  this.isAuthor = (email) => this.email === email ;
  this.comparePublicationDate = (publicationDate) => {
    if (!dayjs(this.publicationDate).isValid()) return 1;
    if (!dayjs(publicationDate).isValid()) return -1;
    return dayjs(this.publicationDate).isBefore(dayjs(publicationDate)) ? -1 : 1 ;
  };
}

function Block(bid, pid, type, content, position) {
  this.bid = bid;    
  this.pid = pid;
  this.type = type;    
  this.content = content;
  this.position = position;
}

const ImgNames = ['1.png', '2.png', '3.png', '4.png', '5.png', '6.png'];

export {Page, Block, ImgNames} ;