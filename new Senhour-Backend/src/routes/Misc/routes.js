const Route = require("../../Structures/Route");

module.exports = class Routes extends Route {
    constructor(...args) {
        super(...args, {
            name: 'routes',
            description: 'Gets all Routes.',
            method: 'GET',
            category: "Misc"
        });
    }
    
    /**
     * 
     * @param {import("express").Request} req 
     * @param {import("express").Response} res 
     */
    async RouteRun(req, res) {
        // Group routes by category and method
        const routes = [];
        this.app.routes.filter(gg => gg.displayOnRoutes == true).forEach(route => {
            routes.push(route);
        });

        // Group routes into categories and methods
        const groupedRoutes = routes.reduce((acc, route) => {
            acc[route.category] = acc[route.category] || {};
            acc[route.category][route.method] = acc[route.category][route.method] || []; 
            acc[route.category][route.method].push({
                name: route.name,
                description: route.description,
                usage: route.usage ?? `/${route.name}`,
                examplePayload: route.examplePayload,
                responseExample: route.responseExample,
                headers: route.headers,
                queryParams: route.queryParams,
                });
            return acc;
        }, {});

        // Render the EJS template with the groupedRoutes data
        res.render('routes.ejs', { routes: groupedRoutes });
    }
}
