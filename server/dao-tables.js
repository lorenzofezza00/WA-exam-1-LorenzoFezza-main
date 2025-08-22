'use strict';

/* Data Access Object (DAO) module for accessing films data */

const db = require('./db');
const dayjs = require("dayjs");
const { Page, Block } = require('./tables');


/* TITLE */
exports.getTitle = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM titles';
    db.get(sql, (err, row) => {
      if (err) { reject(err); }      
      resolve(row.title);

    });
  });
}

exports.updateTitle = (title) => {
  return new Promise((resolve, reject) => {
    const sql = 'UPDATE titles SET title=?';
    db.run(sql, [title], function (err) {
      if (err) {
        reject(err);
      }
      if (this.changes !== 1) {
        resolve({ error: 'No title was updated.' });
      } else {
        resolve(exports.getTitle()); 
      }
    });
  });
}

/* PAGES */

exports.listPages = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM pages';
    db.all(sql, (err, rows) => {
      if (err) { reject(err); }

      const pages = rows.map((p) => 
        new Page(p.pid, p.title, p.email, p.creationDate, p.publicationDate)
      );                
      resolve(pages);

    });
  });
};

exports.getPage = (pid) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM pages WHERE pid=?';
    db.get(sql, [pid], (err, row) => {
      if (err) {
        reject(err);
      }
      if (row == undefined) {
        resolve({ error: 'Page not found.' });
      } else {
        const page = new Page(row.pid, row.title, row.email, row.creationDate, row.publicationDate);             
        resolve(page);
      }
    });
  });
};


exports.createPage = (page) => {
  if (page.publicationDate == '')
    page.publicationDate = null;

  return new Promise((resolve, reject) => {
    const sql = 'INSERT INTO pages (pid, title, email, creationDate, publicationDate) VALUES(?, ?, ?, ?, ?)';
    db.run(sql, [
      page.pid,
      page.title, 
      page.email, 
      page.creationDate, 
      page.publicationDate
    ], function (err) {
      if (err) {
        reject(err);
      }
      resolve(exports.getPage(page.pid));
    });
  });
};

exports.updatePage = (page, pid) => {
  if (page.publicationDate == '')
    page.publicationDate = null;

  return new Promise((resolve, reject) => {
    const sql = 'UPDATE pages SET title=?, email=?, creationDate=?, publicationDate=? WHERE pid=?';
    db.run(sql, [page.title, page.email, page.creationDate, page.publicationDate, pid], function (err) {
      if (err) {
        reject(err);
      }
      if (this.changes !== 1) {
        resolve({ error: 'No page was updated.' });
      } else {
        resolve(exports.getPage(page.pid)); 
      }
    });
  });
};

exports.deletePage = (pid) => {
  return new Promise((resolve, reject) => {
    const sql = 'DELETE FROM pages WHERE pid=?';
    db.run(sql, [pid], function (err) {
      if (err) {
        reject(err);
      }
      if (this.changes !== 1)
        resolve({ error: 'No page deleted.' });
      else
        resolve(null);
    });
  });
}


/* BLOCKS */

exports.listBlocksByPid = (pid) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM blocks WHERE pid = ?';
    db.all(sql, [pid], (err, rows) => {
      if (err) { reject(err); }

      const blocks = rows.map((b) =>
        new Block(b.bid, b.pid, b.type, b.content, b.position)
      );                
      resolve(blocks);
    });
  });
};

exports.getBlockByBidPid = (bid, pid) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM blocks WHERE bid=? AND pid=?';
    db.get(sql, [bid, pid], (err, row) => {
      if (err) {
        reject(err);
      }
      if (row == undefined) {
        resolve({ error: 'Block not found.' });
      } else {
        const block = new Block(row.bid, row.pid, row.type, row.content, row.position);            
        resolve(block);
      }
    });
  });
};

exports.createBlock = (block) => {
  return new Promise((resolve, reject) => {
    const sql = 'INSERT INTO blocks (pid, type, content, position) VALUES (?, ?, ?, ?)';
    db.run(sql, [
      block.pid, 
      block.type, 
      block.content,
      block.position, 
    ], function (err) {
      if (err) {
        reject(err);
      }
      resolve(exports.getBlockByBidPid(this.lastID, block.pid));
    });
  });
};

exports.updateBlock = (block, bid, pid) => {

  return new Promise((resolve, reject) => {
    const sql = 'UPDATE blocks SET type=?, content=?, position=? WHERE bid=? AND pid=?';
    db.run(sql, [block.type, block.content, block.position, bid, pid], function (err) {
      if (err) {
        reject(err);
      }
      console.log(bid + ' ' + pid + ' ' + ' ' + this.changes)
      if (this.changes !== 1) {
        resolve({ error: 'No block was updated.' });
      } else {
        resolve(exports.getBlockByBidPid(bid, pid)); 
      }
    });
  });
};

exports.deleteBlocksByPid = (pid) => {
  return new Promise((resolve, reject) => {
    const sql = 'DELETE FROM blocks WHERE pid=?';
    db.run(sql, [pid], function (err) {
      if (err) {
        reject(err);
      }
      if (this.changes < 1)
        resolve({ error: 'No block deleted.' });
      else
        resolve(null);
    });
  });
}

exports.deleteBlockByBidPid = (bid, pid) => {
  return new Promise((resolve, reject) => {
    const sql = 'DELETE FROM blocks WHERE bid=? AND pid=?';
    db.run(sql, [bid, pid], function (err) {
      if (err) {
        reject(err);
      }
      if (this.changes !== 1)
        resolve({ error: 'No block deleted.' });
      else
        resolve(null);
    });
  });
}


