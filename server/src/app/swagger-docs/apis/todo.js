/**
 * @swagger
 * tags:
 *   name: Todo
 *   description: Todo management API
 */

/**
 * @swagger
 * /todo:
 *   get:
 *     summary: Retrieve a list of Todo
 *     tags:
 *       - Todo
 *     responses:
 *       200:
 *         description: A list of Todo
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     example: "cjrscj5d40002s6s0b6nq9jfg"
 *                   title:
 *                     type: string
 *                     example: "title"
 *                   completed:
 *                     type: boolean
 *                     example: true
 *                   createdAt:
 *                     type: string
 *                     example: "2024-01-01T00:00:00Z"
 *                   updatedAt:
 *                     type: string
 *                     example: "2024-01-01T00:00:00Z"
 */

/**
 * @swagger
 * /todo/{id}:
 *   get:
 *     summary: Retrieve a single Todo by id
 *     tags:
 *       - Todo
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The Todo id
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A single Todo object
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                   id:
 *                     type: string
 *                     example: "cjrscj5d40002s6s0b6nq9jfg"
 *                   title:
 *                     type: string
 *                     example: "title"
 *                   completed:
 *                     type: boolean
 *                     example: true
 *                   createdAt:
 *                     type: string
 *                     example: "2024-01-01T00:00:00Z"
 *                   updatedAt:
 *                     type: string
 *                     example: "2024-01-01T00:00:00Z"
 *       404:
 *         description: Todo not found
 */

/**
 * @swagger
 * /todo/create:
 *   post:
 *     summary: Create a new Todo
 *     tags:
 *       - Todo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *                   title:
 *                     type: string
 *                     example: "title"
 *                   completed:
 *                     type: boolean
 *                     example: true
 *     responses:
 *       201:
 *         description: Todo created successfully.
 */

/**
 * @swagger
 * /todo/update/{id}:
 *   put:
 *     summary: Update a Todo by id
 *     tags:
 *       - Todo
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The Todo id
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *                   title:
 *                     type: string
 *                     example: "title"
 *                   completed:
 *                     type: boolean
 *                     example: true
 *     responses:
 *       200:
 *         description: Todo updated successfully.
 *       404:
 *         description: Todo not found
 */

/**
 * @swagger
 * /todo/delete/{id}:
 *   delete:
 *     summary: Delete a Todo by id
 *     tags:
 *       - Todo
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The Todo id
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Todo successfully deleted
 *       404:
 *         description: Todo not found
 */