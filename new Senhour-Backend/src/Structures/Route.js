const express = require('express');
const app = require("../../index.js")
class Route {
    /**
     * Creates an instance of Route.
     * @param {app} app The client object.
     * @param {Object} options Options for the route.
     * @param {string} options.name The name of the route.
     * @param {string} options.description The description of the route.
     * @param {string} [options.category] The category of the route.
     * @param {string} [options.usage] The usage information for the route.
     * @param {string} [options.method] The method used for this route.
     * @param {Boolean} options.displayOnRoutes to display on /routes or no
     * @param {Object} options
     * @param {Object} [options.examplePayload] Example JSON body for POST/PUT
     * @param {Object} [options.headers] Example headers (e.g. auth)
     * @param {Object} [options.queryParams] Example query parameters
     * @param {Object} [options.responseExample] Example response body
    */
constructor(app, options = {}, {
    name = options.name,
    description = options.description,
    category = options.category,
    usage = options.usage,
    method = options.method,
    displayOnRoutes = options.displayOnRoutes,
    examplePayload = options.examplePayload,
    headers = options.headers,
    queryParams = options.queryParams,
    responseExample = options.responseExample,
    authed = options.authed ?? false, // <-- add this
    middleware = options.middleware || [] // <-- still supported
} = {}) {


         /**
         * Client
         * @type {app} 
         */ 
        this.app = app;
        /** 
         * Route name
         * @type {String} 
         */ 
         this.name = name

        /**
         * Route Description
         * @type {Description|DescriptionFunction}
         */ 
         this.description = typeof description === 'function' ? description.bind(this) : description;

        /**
         * Route Category
         * @type {String}
         */ 
        this.category = category || 'Others'

        /**
         * Route usage
         * @type {String}
         */ 
        this.usage = usage || null

        /**
         * Route Method
         * @type {'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS' | 'HEAD' | 'CONNECT' | 'TRACE'} 
         */
        this.method = method


        /**
         * Display on Routes or no
         * @type {Boolean}
         */
        this.displayOnRoutes = displayOnRoutes ?? true

        this.examplePayload = examplePayload ?? null;
        this.headers = headers ?? null;
        this.queryParams = queryParams ?? null;
        this.responseExample = responseExample ?? null;


        this.authed = authed;
        this.middleware = middleware;
        
    }
    /**
     * 
     * @param {Request} req 
     * @param {Response} res 
     */
    async RouteRun(req, res) {

        throw new Error(`Route ${this.name} doesn't provide a run method!`);
    };
    

    async getRouter() {
        const router = express.Router();
      
        const middlewares = [];
      
        // If the route requires authentication
        if (this.authed) {
          const auth = require("../middleware/auth");
          middlewares.push(auth);
        }
      
        // If custom middleware is added
        if (Array.isArray(this.middleware) && this.middleware.length > 0) {
          middlewares.push(...this.middleware);
        }
      
        router[this.method.toLowerCase()](this.path, ...middlewares, async (req, res) => {
          try {
            await this.RouteRun(req, res);
          } catch (error) {
            console.error(error);
            res.status(500).send('Internal Server Error');
          }
        });
      
        return router;
      }
      

}

module.exports = Route;