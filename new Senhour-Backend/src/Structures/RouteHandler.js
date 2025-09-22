const { readdirSync, statSync } = require('fs');
const path = require('path');
let { sep } = require("path")
const Client = require('../../index'); // Adjust the path as necessary

class RoutesHandler {
    /**
     * 
     * @param {Client} app 
     * @param {*} param1 
     */
    constructor(app, {
        directory
    }) {
        this.app = app;
        this.directory = directory;
    }
    isClass(input) {
        return typeof input === 'function' &&
            typeof input.prototype === 'object' &&
            input.toString().substring(0, 5) === 'class';
    }; 
    async init() {
        await this.loadRoutes();
    }
    formatRoutes() {
        let formatted = [];
        const categories = readdirSync(this.directory);
        for (const category of categories) {
            let routes = this.getRoutes(path.join(this.directory, category).split(/\\/g).join('/'));
            let routeData = [];
            for (const route of routes) {
                let data = require(`${route}`)
                let routeInfo = this.app.routes.get(data.name.toLowerCase())
                routeData.push({
                    name: data.name,
                    description: routeInfo.description,
                    method: routeInfo.method,
                    displayOnRoutes: routeInfo.displayOnRoutes,
                    usage: routeInfo.usage || undefined,
                    

                })
            }
            formatted.push({ category: category, routes: routeData });
        }
        return formatted;
    }
    getRoutes(directory) {
        const results = [];

        (function read(dir) {
            const files = readdirSync(dir);
            for (const file of files) {
                const filepath = path.join(dir, file).split(/\\/g).join('/');
                if (statSync(filepath).isDirectory()) {
                    read(filepath);
                } else {
                    results.push(filepath);
                }
            }
        }(directory));
        return results;
    }

    get dir() {
        return `${process.cwd()}${sep}`
    }
    async loadRoutes() {
        const files = this.getRoutes(this.directory);
        for (const routeFile of files) {
            delete require.cache[require.resolve(routeFile)];

            const { name } = require(routeFile)
            const File = require(routeFile);
        
            if (!this.isClass(File)) throw new Error(`Route ${name} does not export a class.`);
            const route = new File(this.app, name.toLowerCase());
            this.app.routes.set(route.name, route);


            
   /*          console.log(`Loaded route: ${route.method.toUpperCase()}`, route.name); // Add this line for debugging */
    
            // Dynamically use the appropriate method based on the route's method configuration
            const method = route.method.toLowerCase();
            this.app.app[method](`/${route.name}`, async (req, res) => {
                try {
                    await route.RouteRun(req, res);
                } catch (error) {
                    console.error(error);
                    res.status(500).send('Internal Server Error');
                }
            });
        }

        let routes = this.app.routes;
        let methodCounts = {};
        for (const [key, value] of routes.items) {
          let method = value.method;
          methodCounts[method] = (methodCounts[method] || 0) + 1;
        }

        for (const method in methodCounts) {
          this.app.classLoader.push(`[RoutesLoader] ${methodCounts[method]} ${method} Loaded`);
        }
    }
}

module.exports = RoutesHandler;