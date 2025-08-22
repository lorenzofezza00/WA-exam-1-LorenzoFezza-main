import dayjs from 'dayjs';
import { Block, Page } from './tables';
const APIURL = 'http://localhost:3000/api';

/**
 * A utility function for parsing the HTTP response.
 */
function getJson(httpResponsePromise) {
    // server API always return JSON, in case of error the format is the following { error: <message> } 
    return new Promise((resolve, reject) => {
      httpResponsePromise
        .then((response) => {
          if (response.ok) {
  
           // the server always returns a JSON, even empty {}. Never null or non json, otherwise the method will fail
           response.json()
              .then( json => resolve(json) )
              .catch( err => reject({ error: "Cannot parse server response" }))
  
          } else {
            // analyzing the cause of error
            response.json()
              .then(obj => 
                reject(obj)
                ) // error msg in the response body
              .catch(err => reject({ error: "Cannot parse server response" })) // something else
          }
        })
        .catch(err => 
          reject({ error: "Cannot communicate"  })
        ) // connection error
    });
  }

  /* TITLE */
  const getTitle = async () => {
    return getJson( fetch(APIURL + '/title', { credentials: 'include' }))
      .then( title => {
        return title;
      } )
  }

  function updateTitle(title) {
    return getJson(
      fetch(APIURL + '/title', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(title)
      })
    )
  }

  /* PAGES */

  const listPages = async () => {
    return getJson(
        fetch(APIURL + '/pages', { credentials: 'include' })
    ).then( json => {
      return json.map((p) => {
        if (p.creationDate)
          p.creationDate = dayjs(p.creationDate);
        const clientPage = new Page(p.pid, p.title, p.email, p.creationDate, p.publicationDate);
        return clientPage;
      })
    })
  }

  const getPage = async (pid) => {
    return getJson( fetch(APIURL + '/pages/' + pid, { credentials: 'include' }))
      .then( page => {
        if (page.creationDate)
        page.creationDate = dayjs(page.creationDate);
        const clientPage = new Page(page.pid, page.title, page.email, page.creationDate, page.publicationDate);
        return clientPage;
      } )
  }

  function updatePage(page) {
    console.log(page)
    if (page && page.creationDate && (page.creationDate instanceof dayjs))
        page.creationDate = page.creationDate.format("YYYY-MM-DD");
    if (page && page.publicationDate && (page.publicationDate instanceof dayjs))
        page.publicationDate = page.publicationDate.format("YYYY-MM-DD");
    return getJson(
      fetch(APIURL + "/pages/" + page.pid, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(page) // dayjs date is serialized correctly by the .toJSON method override
      })
    )
  }

  function createPage(page) {
    return getJson(
      fetch(APIURL + "/pages/", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(page) 
      })
    )
  }

  function deletePage(pid) {
    return getJson(
      fetch(APIURL + "/pages/" + pid, {
        method: 'DELETE',
        credentials: 'include'
      })
    )
  }

  /* BLOCK */

  const listBlocks = async (pid) => {
    return getJson(
        fetch(APIURL + '/pages/' + pid + '/blocks', { credentials: 'include' })
    ).then( json => {
      return json.map((b) => {
        const clientBlock = new Block(b.bid, b.pid, b.type, b.content, b.position);
        return clientBlock;
      })
    })
  }

//   const getBlockByBidPid = async (bid, pid) => {
//     return getJson( fetch(APIURL + '/pages/' + pid + '/blocks/' + bid, { credentials: 'include' }))
//       .then( b => {
//         const clientBlock = new Block(b.bid, b.pid, b.type, b.content, b.position);
//         return clientBlock;
//       } )
//   }

  function updateBlock(block) {
    return getJson(
      fetch(APIURL + "/pages/" + block.pid + '/blocks/' + block.bid , {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(block) // dayjs date is serialized correctly by the .toJSON method override
      })
    )
  }

  function createBlock(block) {
    return getJson(
      fetch(APIURL + "/pages/" + block.pid + '/blocks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(block) 
      })
    )
  }

  function deleteBlocksByPid(pid) {
    return getJson(
      fetch(APIURL + "/pages/" + pid + "/blocks", {
        method: 'DELETE',
        credentials: 'include'
      })
    )
  }

  function deleteBlocksByBidPid(bid, pid) {
    return getJson(
      fetch(APIURL + "/pages/" + pid + '/blocks/' + bid, {
        method: 'DELETE',
        credentials: 'include'
      })
    )
  }

  /* USER */

  const logIn = async (credentials) => {
    return getJson(fetch(APIURL + '/sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',  // this parameter specifies that authentication cookie must be forwared
      body: JSON.stringify(credentials),
    })
    )
  };

  const getUserInfo = async () => {
    return getJson(fetch(APIURL + '/sessions/current', {
      // this parameter specifies that authentication cookie must be forwared
      credentials: 'include'
    })
    )
  };

  const getUsers = async () => {
    return getJson(fetch(APIURL + '/users', {
      // this parameter specifies that authentication cookie must be forwared
      credentials: 'include'
    }))
  };

  const logOut = async() => {
    return getJson(fetch(APIURL + '/sessions/current', {
      method: 'DELETE',
      credentials: 'include'  // this parameter specifies that authentication cookie must be forwared
    })
    )
  }

const API = { logIn, getUserInfo, logOut, listPages,
   getPage, updatePage, createPage, deletePage, listBlocks,
    updateBlock, createBlock, deleteBlocksByPid,
     deleteBlocksByBidPid, getTitle, updateTitle, getUsers};
export default API;