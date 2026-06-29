const Employee = require('../model/Employee');

const getEmployees = async (req, res) => {
    try {
        // Fetch all employees from the database
        const employees = await Employee.find().exec();
        res.json(employees);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error fetching employees." });
    }
}

const createEmployee = async (req,res)=>{

    if (!req?.body?.firstname || !req?.body?.lastname) {
        return res.status(400).json({ message: 'First and last names are required.' });
    }

    try{
        //MongoDb handles unique id automatically
       const newEmployee = await Employee.create({
            "firstname":req.body.firstname,
            "lastname": req.body.lastname
        })
        res.status(201).json(newEmployee);
    } catch(err){
        console.error(err);
        res.status(500).json({message:"Error creating employee"})
    }
}

const updateEmployee = async (req, res) => {
    // 1. Check if an ID was actually provided
    if (!req?.body?.id) {
        return res.status(400).json({ message: 'ID parameter is required.' });
    }

    try {
        // 2. Find the employee by their MongoDB _id
        const employee = await Employee.findOne({ _id: req.body.id }).exec();

        // 3. If employee doesn't exist, return a 400 error
        if (!employee) {
            return res.status(400).json({ message: `Employee ID ${req.body.id} not found` });
        }

        // 4. Update fields if they were provided in the request body
        if (req.body.firstname) employee.firstname = req.body.firstname;
        if (req.body.lastname) employee.lastname = req.body.lastname;

        // 5. Save the updated document back to MongoDB
        const result = await employee.save();

        // 6. Respond with the newly updated employee data
        res.json(result);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error updating employee" });
    }
}

const deleteEmployee = async (req,res)=>{
    if (!req?.body?.id) {
        return res.status(400).json({ message: 'ID parameter is required.' });
    }

    try {
        // Find by MongoDB _id and delete it in one step
        const employee = await Employee.findOneAndDelete({ _id: req.body.id }).exec();
        
        // If the document didn't exist, employee will be null
        if (!employee) {
            return res.status(400).json({ message: `Employee ID ${req.body.id} not found` });
        }

        // Return the deleted employee object as confirmation
        res.json(employee);

    } catch(err){
        console.error(err);
        res.status(500).json({message: "Error deleting employee"})
    }
}


const getEmployee = async (req, res) => {
    // Check if an ID was actually sent in the URL params (e.g., /employees/60c72b...)
    if (!req?.params?.id) {
        return res.status(400).json({ message: 'Employee ID parameter required.' });
    }

    try {
        // Look for the employee by their ID
        const employee = await Employee.findOne({ _id: req.params.id }).exec();
        
        if (!employee) {
            return res.status(400).json({ message: `Employee ID ${req.params.id} not found` });
        }

        res.json(employee);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching employee" });
    }
}

module.exports = {
    getEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getEmployee
}