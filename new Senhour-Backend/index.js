require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const Collection = require("./src/Structures/Collection");
const RoutesHandler = require("./src/Structures/RouteHandler");
const Utils = require("./src/Utils/Utils");
const Logger = require("./src/Utils/Logger.js");
const path = require("node:path");
const Database = require("./src/Database/index.js");

class API {
  constructor() {
    this.app = express();
    this.classLoader = [];
    this.clientLoader = [];
    this.logger = new Logger(this);
    this.routes = new Collection();
    this.utils = new Utils();
    this.database = new Database(this);
    this.port = process.env.PORT || 5000;
    this.routesHandler = new RoutesHandler(this, {
      directory: `${process.cwd()}/src/routes/`,
    });

    // Body parsers
    this.app.use(bodyParser.urlencoded({ extended: false }));
    this.app.use(bodyParser.json());
    this.app.use((req, res, next) => {
      res.header("Access-Control-Allow-Origin", "*"); // Allow any origin
      res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS"); // Allow all standard methods
      res.header("Access-Control-Allow-Headers", "Content-Type, Authorization, x-auth-token"); // Allow required headers
      
      // If the request method is OPTIONS, respond with 200 status code
      if (req.method === "OPTIONS") {
        return res.sendStatus(200);
      }
    
      next();
    });

    //simple pages
    this.app.set('view engine', 'ejs');
    this.app.set('views', path.join(__dirname, 'src/pages'));
    // Note: Session and passport middleware will be initialized after the database connection in start()
  }
  async start() {
    try {
      // Initialize database
      await this.database.init();
      this.pool = this.database.pool;
      this.connection = this.database.connection;

      // Initialize routes AFTER middleware
      await this.routesHandler.init();

      // Handle 404 errors
      this.app.use(this.handle404);

      // Start the server
      this.app.listen(this.port, () => {
        this.classLoader.push(`[HandlerLoader] Total ${this.routes.size()} Routes loaded`);
        this.logger.info(this.classLoader);
        this.clientLoader.push(...[
          `[API]             Running on port ${this.port}`,
          `[Node.js]         ${process.version}`,
          `[Platform]        ${process.platform.startsWith("win") ? "Windows" : process.platform} ${process.arch}`,
          `[Memory]          ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB / ${(process.memoryUsage().rss / 1024 / 1024).toFixed(2)} MB`,
        ]);
        this.logger.success(this.clientLoader);
      });

    } catch (error) {
      console.error(error);
      process.exit(1);
    }
  }

  renderTemplate = async (res, req, template, data = {}) => {
    // Default base data passed to the template
    const dataDirs = path.resolve(`${process.cwd()}${path.sep}src`);
    const templateDirs = path.resolve(`${dataDirs}${path.sep}pages`);
    const baseData = {
      path: req.path,
    };
    // Render template with the merged data
    res.render(
      path.resolve(`${templateDirs}${path.sep}${template}`),
      Object.assign(baseData, data),
    );
  };

  handle404(req, res, next) {
    res.status(404).send('404 - Not Found');
  }
}

const handler = new API();
handler.start();

module.exports = handler;
