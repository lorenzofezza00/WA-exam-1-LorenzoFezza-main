'use strict' ;
const dayjs = require('dayjs');
function Page(pid, title, email, creationDate, publicationDate) {    
  this.pid = pid;
  this.title = title;    
  this.email = email;
  this.creationDate = dayjs(creationDate).format("YYYY-MM-DD");    
  this.publicationDate = publicationDate == undefined ? '' : dayjs(publicationDate).format("YYYY-MM-DD");
  this.toString = () => this.text +  ' by ' + this.author ;
}
function Block(bid, pid, type, content, position) {
    this.bid = bid;    
    this.pid = pid;
    this.type = type;    
    this.content = content;
    this.position = position;
}
exports.Page = Page ;
exports.Block = Block ;
