// src/questions.js
// Export a question bank categorized by language.
// Each question has: id, question, options (array), correctAnswer (string)

const QUESTIONS = {
  JavaScript: [
    { id: 'js1', question: 'What is the output of: console.log(typeof typeof 1)?', options: ['number','string','undefined','object'], correctAnswer: 'string' },
    { id: 'js2', question: 'Which method converts JSON string to object?', options: ['JSON.parse','JSON.stringify','JSON.toObject','JSON.convert'], correctAnswer: 'JSON.parse' },
    { id: 'js3', question: 'Which keyword is used to create a promise?', options: ['async','promise','new Promise','defer'], correctAnswer: 'new Promise' },
    { id: 'js4', question: 'Which of these is NOT a JS data type?', options: ['Symbol','BigInt','Array','Undefined'], correctAnswer: 'Array' },
    { id: 'js5', question: 'What does === check?', options: ['Value only','Type only','Value and Type','Neither'], correctAnswer: 'Value and Type' },
    { id: 'js6', question: 'Which method adds an item to end of array?', options: ['push','pop','shift','unshift'], correctAnswer: 'push' },
    { id: 'js7', question: 'Which function is used to delay execution?', options: ['setTimeout','delay','sleep','defer'], correctAnswer: 'setTimeout' },
    { id: 'js8', question: 'What is a closure?', options: ['Scope chain','A promise','An object','A library'], correctAnswer: 'Scope chain' }
  ],
  Python: [
    { id: 'py1', question: 'Which of these is immutable in Python?', options: ['list','dict','set','tuple'], correctAnswer: 'tuple' },
    { id: 'py2', question: 'What is the output of: len("hello")?', options: ['4','5','6','error'], correctAnswer: '5' },
    { id: 'py3', question: 'Which keyword creates a generator?', options: ['yield','return','gen','create'], correctAnswer: 'yield' },
    { id: 'py4', question: 'Which structure is key:value?', options: ['list','tuple','dict','set'], correctAnswer: 'dict' },
    { id: 'py5', question: 'What does PEP stand for (Python)?', options: ['Python Enhancement Proposal','Python Example Page','Program Execution Plan','Private Enum Protocol'], correctAnswer: 'Python Enhancement Proposal' },
    { id: 'py6', question: 'Which symbol starts a comment?', options: ['//','/*','#','--'], correctAnswer: '#' },
    { id: 'py7', question: 'Method to add item to end of list?', options: ['add','append','push','insertEnd'], correctAnswer: 'append' },
    { id: 'py8', question: 'Which function reads input from user?', options: ['input','scan','read','get'], correctAnswer: 'input' }
  ],
  Java: [
    { id: 'java1', question: 'Which of these is not a Java access modifier?', options: ['public','private','protected','friendly'], correctAnswer: 'friendly' },
    { id: 'java2', question: 'What does JVM stand for?', options: ['Java Variable Machine','Java Virtual Machine','Java Visual Machine','None'], correctAnswer: 'Java Virtual Machine' },
    { id: 'java3', question: 'Which keyword is used to inherit a class?', options: ['implements','extends','inherits','uses'], correctAnswer: 'extends' },
    { id: 'java4', question: 'Which is entry point of a Java program?', options: ['main()','start()','run()','init()'], correctAnswer: 'main()' },
    { id: 'java5', question: 'Which collection does not allow duplicates?', options: ['List','Set','Map','Array'], correctAnswer: 'Set' },
    { id: 'java6', question: 'Which one is a primitive type?', options: ['String','Integer','int','ArrayList'], correctAnswer: 'int' },
    { id: 'java7', question: 'What does JRE contain?', options: ['Compiler','JVM + libraries','IDE','Source code'], correctAnswer: 'JVM + libraries' },
    { id: 'java8', question: 'Which keyword prevents inheritance?', options: ['static','final','private','sealed'], correctAnswer: 'final' }
  ]
};

export default QUESTIONS;

