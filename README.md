[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-24ddc0f5d75046c5622901739e7c5dd533143b0c8e959d652212380cedb1ea36.svg)](https://classroom.github.com/a/_XpznRuT)
# Exam #1: "CMSmall"

## Student: s312689 FEZZA LORENZO 

# Server side

## API Server

- GET `/api/title`
  - request parameters: ```none```
  - response body content: 
  ```
    {
      title : 'CMSmall'
    }
  ```

- PUT `/api/title`
  - request parameters and request body content: 
  (body) 
  ```
    {
      title : 'CMSmall 0.0.1'
    }
  ```
  - response body content: 
  ```
    {
      title : 'CMSmall 0.0.1'
    }
  ```


- POST `/api/sessions`
  - request parameters and request body content: 
    (body) 
  ```
    {
      username: "mario.rossi@polito.it"
      password: "password"
    }
    ```
  - response body content: 
  ```
    {
      email: "mario.rossi@polito.it"
      role: "Regular"
    }
  ```

- GET `/api/sessions/current`
  - request parameters: ```none```
  - response body content: 
  ```
    {
      email: "mario.rossi@polito.it"
      role: "Regular"
    }
  ```

- DELETE `/api/session/current`
  - request parameters: ```none```
  - response body content: ```none```

- GET `/api/pages`
  - request parameters: ```none```
  - response body content: 
  ```
    [
      {
        "pid": 1,
        "title": "Enjoy Learning !",
        "email": "john.doe@polito.it",
        "creationDate": "2023-10-16",
        "publicationDate": "2023-05-17"
      },
      {
        "pid": 2,
        "title": "Hacker",
        "email": "john.doe@polito.it",
        "creationDate": "2023-10-16",
        "publicationDate": ""
      }
    ]
  ```
- GET `/api/pages/:pid`
  - request parameters: (params) ``` pid ```
  - response body content: 
  ```
    {
      "pid": 6,
      "title": "Life",
      "email": "mario.rossi@polito.it",
      "creationDate": "2023-10-16",
      "publicationDate": "2024-05-17"
    }
  ```
- POST `/api/pages`
  - request parameters and request body content :(body)
  ```
    {
      "pid": 6,
      "title": "Life",
      "email": "mario.rossi@polito.it",
      "creationDate": "2023-10-16",
      "publicationDate": "2024-05-17"
    }
  ```
  - response body content :
  ```
    {
      "pid": 6,
      "title": "Life",
      "email": "mario.rossi@polito.it",
      "creationDate": "2023-10-16",
      "publicationDate": "2024-05-17"
    }
  ```
- PUT `/api/pages/pid`
  - request parameters and request body content : (params) ```pid```, (body)
  ```
    {
      "pid": 6,
      "title": "Life Updated",
      "email": "mario.rossi@polito.it",
      "creationDate": "2023-10-16",
      "publicationDate": "2024-05-17"
    }
  ```
  - response body content :
  ```
    {
      "pid": 6,
      "title": "Life Updated",
      "email": "mario.rossi@polito.it",
      "creationDate": "2023-10-16",
      "publicationDate": "2024-05-17"
    }
  ```
- DELETE `/api/pages/:pid`
  - request parameters: (params) ```pid```
  - response body content: ```{}```

- GET `/api/pages/:pid/blocks`
  - request parameters: (params) ``` pid ```
  - response body content: 
  ```
    [
      {
        "bid": 6,
        "pid": 6,
        "type": "header",
        "content": "Every day I live my life",
        "position": 0
      },
      {
        "bid": 12,
        "pid": 6,
        "type": "paragraph",
        "content": "I really enjoy living my life",
        "position": 1
      },
      {
        "bid": 18,
        "pid": 6,
        "type": "image",
        "content": "3.png",
        "position": 2
      }
    ]
  ```
- POST `/api/pages/:pid/blocks`
  - request parameters and request body content :(body)
  ```
    {
      "pid": 6,
      "type": "image",
      "content": "1.png",
      "position": 3
    }
  ```
  - response body content : (bid)
  ```
    19
  ```

- PUT `/api/pages/:pid/blocks/:bid`
  - request parameters and request body content : (params) ```pid```, ```bid```, (body)
  ```
    {
      "bid": 19,
      "pid": 6,
      "type": "image",
      "content": "2.png",
      "position": 3
    }
  ```
  - response body content :
  ```
    {
      "pid": 6,
      "title": "Life Updated",
      "email": "mario.rossi@polito.it",
      "creationDate": "2023-10-16",
      "publicationDate": "2024-05-17"
    }
  ```

- DELETE `/api/pages/:pid/blocks`
  - request parameters: (params) ```pid```
  - response body content: ```none```
  
- DELETE `/api/pages/:pid/blocks/:bid`
  - request parameters: (params) ```pid```, ```bid``` 
  - response body content: ```none```

## Database Tables

- Table `users` - contains (email, hash, salt, role)
- Table `pages` - contains (pid, title, email, creationDate, publicationDate)
- Table `blocks` - contains (pid, type, content, position)
- Table `titles` - contains (title)

# Client side


## React Client Application Routes

- Route `/`: display a list of pages and the first page published is visualized (if exists)
- Route `/login`: display a form to execute the login
- Route `/pages/:pid`: page infos and content is shown
- Route `/pages/add`: add page form is shown, the admin can control more things than the regular user
- Route `/pages/edit/:pid`: page infos and contents are shown, the admin can control more things than the regular user
- Route `#`: default page loaded in cas of unexisting URLs

## Main React Components

- `Navigation` (in `Navigation.jsx`): A navbar used to display login/logout and eventually change the title-brand of the website
- `LoginForm` (in `Auth.jsx`): A form used to perform the login
- `DefaultLayout` (in `Layout.jsx`): A sidebar to select available pages to display and eventually perform edit, delete or add
- `Page` (in `Page.js`): A card used to display a page and its blocks
- `EditForm` (in `FormPage.jsx`): A form used to edit a page and its blocks
- `AddForm` (in `FormPage.jsx`): A form used to add a page and its blocks, a header and a paragraph are created by default
- `EditBlockForm` (in `FormBlocks.jsx`): A form used to edit the content or position of an existing block of a page
- `AddBlockForm` (in `FormBlocks.jsx`): A form used to add a block of a page, selecting the type and inserting the content

# Usage info

## Example Screenshot

- ## Opening the app
![Screenshot](./img/intro.png)
![Screenshot](./img/not_logged_in.png)

- ## Regular user
![Screenshot](./img/regular_login.png)
![Screenshot](./img/front_office_logged_in.png)
![Screenshot](./img/back_office_regular.png)
![Screenshot](./img/eidt_page_regular.png)
![Screenshot](./img/add_page_regular.png)

- ## Admin user
![Screenshot](./img/login_admin.png)
![Screenshot](./img/back_office_admin.png)
![Screenshot](./img/edit_page_admin.png)
![Screenshot](./img/add_page_admin.png)
![Screenshot](./img/change_title_adm.png)

  <!-- - ## Opening the app
<img src="./img/intro.png" width="45%" height="45%">
<img src="./img/not_logged_in.png" width="45%" height="45%">

- ## Regular user
<img src="./img/regular_login.png" width="45%" height="45%">
<img src="./img/front_office_logged_in.png" width="45%" height="45%">
<img src="./img/back_office_regular.png" width="45%" height="45%">
<img src="./img/eidt_page_regular.png" width="45%" height="45%">
<img src="./img/add_page_regular.png" width="45%" height="45%">

- ## Admin user
<img src="./img/login_admin.png" width="45%" height="45%">
<img src="./img/back_office_admin.png" width="45%" height="45%">
<img src="./img/edit_page_admin.png" width="45%" height="45%">
<img src="./img/add_page_admin.png" width="45%" height="45%">
<img src="./img/change_title_adm.png" width="45%" height="45%"> -->


## Users Credentials

|      username                |   password    |
| :--------------------------: | :-----------: |
| john.doe@polito.it           |   password    |
| mario.rossi@polito.it        |   password    |
| francesca@studenti.polito.it |   password    |
| admin@app.it                 |   password    |
