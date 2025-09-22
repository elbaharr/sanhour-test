const Route = require("../../Structures/Route");

module.exports = class Main extends Route {
    constructor(...args) {
        super(...args, {
            name: '',
            description: 'Main Page',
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

        res.status(200).send("Welcome to Sanhour Secret Area.")
    }
}
