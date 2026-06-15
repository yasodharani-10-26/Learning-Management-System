import { collection, getDocs, writeBatch, doc } from "firebase/firestore";
import { db } from "./firebase";
import { Course } from "./types";

const INITIAL_COURSES: Course[] = [
  {
    id: "fs-web-dev",
    title: "Introduction to Full-Stack Web Development",
    description: "Learn the foundational concepts of modern web applications, from building accessible frontends to writing robust APIs, databases, and microservices.",
    category: "Software Engineering",
    difficulty: "Beginner",
    duration: "12 Hours",
    instructorId: "seed-inst-web",
    instructorName: "Dr. Sarah Chen",
    instructorEmail: "sarah.chen@lms.academy",
    coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=600",
    lessonsCount: 3,
    lessons: [
      {
        id: "lesson-1-1",
        title: "How the Internet Works & Client-Server Architecture",
        duration: "25 mins",
        content: `In this introductory lesson, we will explore the core protocols of the web and how clients interact with servers over the network.

When you type a URL, such as 'https://example.com', into your browser's address bar, a series of steps take place:
1. **DNS Resolution**: Your browser contacts a Domain Name System (DNS) server to translate the human-readable domain name into an IP address (e.g. 93.184.216.34).
2. **TCP/IP Handshake**: A transmission control protocol (TCP) connection is established with the hosting server at that IP address.
3. **HTTP Request**: The client (your browser) sends an HTTP GET request requesting the webpage documents.
4. **Server Response**: The server processes the request and sends back HTML, CSS, JavaScript files, and imagery.
5. **DOM Rendering**: The browser parses the HTML into a Document Object Model, executes script blocks, styles the page, and paints the final viewport.

The 'Client-Server' model is asymmetrical: clients make requests, and servers listen for requests, process them, and return responses. State, security rules, and databases are securely maintained on the server-side, while visual interfaces and sensory controls live entirely on the client.`,
        quiz: [
          {
            question: "What is the primary role of a DNS (Domain Name System) server?",
            options: [
              "To render HTML documents for the client browser",
              "To translate hostname domain names into numerical IP addresses",
              "To store session cookie security credentials",
              "To compress asset bundle packages"
            ],
            correctIndex: 1
          },
          {
            question: "Which of the following is an asymmetrical characteristic of Client-Server architecture?",
            options: [
              "Only the client manages permanent persistent databases",
              "Both render the physical visual UI coordinates concurrently",
              "Clients initiate requests; servers listen, process, and respond",
              "Servers are temporary and shut down after a client is closed"
            ],
            correctIndex: 2
          }
        ]
      },
      {
        id: "lesson-1-2",
        title: "Designing RESTful APIs and Designing Endpoints",
        duration: "35 mins",
        content: `REST (Representational State Transfer) is an architectural style designed for distributed hypermedia systems.

Key constraints of RESTful service design:
1. **Client-Server Separation**: Keeps UI concerns separate from data storage concerns.
2. **Stateless**: Each request from client to server must contain all the information necessary to understand and complete the request. The server does not store session context.
3. **Cacheable**: Responses must define themselves as cacheable or not to improve network efficiency.
4. **Uniform Interface**: Resources are uniquely identified in requests (typically via URIs) and manipulated using standard, well-defined HTTP verbs:
   - **GET**: Reads or retrieves resource representations. Must be safe and idempotent.
   - **POST**: Creates a new resource or triggers an action. Non-idempotent.
   - **PUT**: Replaces an existing resource or creates it if it doesn't exist. Idempotent.
   - **PATCH**: Performs incremental, partial updates to a resource.
   - **DELETE**: Permanently removes a resource. Idempotent.

Proper status codes must accompany responses, such as 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 404 (Not Found), and 500 (Server Error).`,
        quiz: [
          {
            question: "Which HTTP verb should be used to retrieve an existing resource representation without altering states?",
            options: ["POST", "PUT", "PATCH", "GET"],
            correctIndex: 3
          },
          {
            question: "What does it mean for an API endpoint to be Stateless?",
            options: [
              "The server stores the full user state in memory across transactions",
              "Each request contains all necessary data parameters to stand alone",
              "No databases are loaded by the server",
              "No styling is processed on the client side"
            ],
            correctIndex: 1
          }
        ]
      },
      {
        id: "lesson-1-3",
        title: "Introduction to Relational and Non-Relational Databases",
        duration: "30 mins",
        content: `All production systems require durable persistence. We broadly classify modern databases into Relational (SQL) and Non-Relational (NoSQL) stores.

**Relational Databases (SQL)**:
- Utilize strict schemas, tables, rows, and structured relations.
- Strong support for ACID transactions (Atomicity, Consistency, Isolation, Durability) making them optimal for transaction-heavy or relational setups (e.g. financial platforms).
- Utilize standard foreign key constraints to represent relationships. Examples include PostgreSQL, MySQL, and SQLite.

**Non-Relational Databases (NoSQL)**:
- Utilize flexible, schema-less records such as JSON Documents, Key-Value pairs, Column Families, or Nodes & Edges (Graphs).
- Highly scalable, optimized for high-throughput and horizontal scaling.
- Denormalization is favored to avoid costly multi-table joins. Examples include MongoDB, Apache Cassandra, and Google Cloud Firestore.

Choosing a database model depends heavily on the consistency requirements, structure complexity, and scalability limits of your workload.`,
        quiz: [
          {
            question: "Which of the following database engines is classified as a Relational (SQL) database?",
            options: ["MongoDB", "PostgreSQL", "Google Cloud Firestore", "Apache Cassandra"],
            correctIndex: 1
          },
          {
            question: "In document databases like Firestore, which technique is preferred instead of costly multi-table joins?",
            options: ["Foreign key cascade constraints", "Schema normalization checks", "Data denormalization", "Direct memory mirroring"],
            correctIndex: 2
          }
        ]
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: "ai-pytorch",
    title: "Deep Learning Foundations with PyTorch",
    description: "An intensive primer on constructing neural networks, understanding gradient descent, forward propagation, and building custom neural layers.",
    category: "Artificial Intelligence",
    difficulty: "Intermediate",
    duration: "18 Hours",
    instructorId: "seed-inst-ai",
    instructorName: "Prof. Marcus Vance",
    instructorEmail: "marcus.vance@lms.academy",
    coverImage: "https://images.unsplash.com/photo-1527474305487-b87b222841cc?auto=format&fit=crop&q=80&w=600",
    lessonsCount: 3,
    lessons: [
      {
        id: "lesson-2-1",
        title: "Tensors, Computational Graphs, and Operations",
        duration: "35 mins",
        content: `Tensors are the fundamental data structures utilized in deep learning. A tensor is generalizable to multi-dimensional numerical arrays.

In PyTorch, a tensor supports auto-differentiation and GPU accelerations:
$ torch.tensor([[1.0, 2.0], [3.0, 4.0]])

**Computational Graphs**:
Behind the scenes, PyTorch computes a dynamic graph consisting of Nodes (representing operators or tensor parameters) and Edges (representing numerical operations).
- When a tensor's 'requires_grad' parameter is set to true, PyTorch tracks its numerical operations.
- **Forward Pass**: Calculations are computed step by step, yielding output.
- **Backward Pass**: When '.backward()' is called on the final scalar loss output, PyTorch automatically traverses the recorded computational graph in reverse, computing partial derivatives (gradients) using the calculus chain rule for all leaf tensors.

This allows backpropagation to easily alter neural network weights for training optimization.`,
        quiz: [
          {
            question: "What is the primary role of PyTorch's dynamic computational graphs?",
            options: [
              "To render interactive charts on-screen",
              "To track tensor operations and automatically calculate analytical gradients",
              "To write SQL statements into database files",
              "To balance server workloads automatically"
            ],
            correctIndex: 1
          },
          {
            question: "Which parameter must be enabled for PyTorch to track operations on a tensor for gradient tracking?",
            options: ["requires_grad=True", "track_tensors=True", "autograd_active=True", "enable_gpu=True"],
            correctIndex: 0
          }
        ]
      },
      {
        id: "lesson-2-2",
        title: "Backpropagation and Gradient Descent Optimizers",
        duration: "40 mins",
        content: `Once we evaluate the forward pass to obtain scores and measure the loss function error, we must update target model weights. This is structured via Backpropagation.

The gradient represents the vector of partial derivatives pointing in the direction of steepest ascend. To locate a local minimum of the loss surfaces, we step in the *opposite* direction of the gradient—a technique known as **Gradient Descent**.

The core iteration loop of training:
1. Compute loss: 'loss = criterion(predictions, targets)'
2. Flush previous gradients: 'optimizer.zero_grad()' to prevent accumulating steps
3. Calculate new gradients via backpropagation: 'loss.backward()'
4. Update weights: 'optimizer.step()'

Common Optimizers in PyTorch:
- **SGD (Stochastic Gradient Descent)**: Simple optimization step with an optional momentum constant.
- **Adam (Adaptive Moment Estimation)**: Utilizes running averages of both the gradients and the squared gradients, dynamically adjusting the learning rate for each network weight individually.`,
        quiz: [
          {
            question: "Why must optimizer.zero_grad() be called before loss.backward() in the training loop?",
            options: [
              "To clear the RAM memory pool",
              "To prevent the accumulative compounding of previous gradients",
              "To reset the GPU thermal throttling threshold",
              "To load fresh seed data weights"
            ],
            correctIndex: 1
          },
          {
            question: "Which feature of the Adam optimizer makes it highly versatile compared to basic Stochastic Gradient Descent (SGD)?",
            options: [
              "It runs strictly on CPUs without graphics acceleration",
              "It uses static learning rates that never adjust",
              "It dynamically adjusts learning rates individually per weight using running momentum statistics",
              "It skips backpropagation entirely"
            ],
            correctIndex: 2
          }
        ]
      },
      {
        id: "lesson-2-3",
        title: "Building Multi-Layer Perceptrons (MLP) with nn.Module",
        duration: "45 mins",
        content: `In PyTorch, custom neural networks inherit from the base 'torch.nn.Module' class. This provides structured access to weight tracking, model parameters, and optimization submodules.

\`\`\`python
import torch.nn as nn

class CustomMLP(nn.Module):
    def __init__(self, input_dim, hidden_dim, output_dim):
        super(CustomMLP, self).__init__()
        # Define layer primitives
        self.fc1 = nn.Linear(input_dim, hidden_dim)
        self.relu = nn.ReLU()
        self.fc2 = nn.Linear(hidden_dim, output_dim)

    def forward(self, x):
        out = self.fc1(x)
        out = self.relu(out)
        out = self.fc2(out)
        return out
\`\`\`

Inside our custom class:
1. **__init__**: Constructor where we instantiate parametric layers (such as Linear layers, Convolution layers, dropout, or normalizers).
2. **forward**: Function defining the computational pathway. We pass numerical activation tensors through the layered architectures, inserting non-linear activation functions (like Rectified Linear Unit - ReLU, or Sigmoid) to enable the model to learn complex, non-linear decision boundaries. Never call '.forward()' directly on a module; call 'model(x)' instead to invoke hooks.`,
        quiz: [
          {
            question: "Which class must custom PyTorch neural networks inherit from?",
            options: ["torch.nn.Module", "torch.Tensor", "torch.optim.Optimizer", "nn.Linear"],
            correctIndex: 0
          },
          {
            question: "Why do we introduce non-linear activation functions (like ReLU) between linear neural layers?",
            options: [
              "To speed up database logging operations",
              "To restrict numerical inputs strictly to negative integers",
              "To enable the network to learn complex, non-linear mathematical mathematical functions",
              "To automatically reset training weights to zero"
            ],
            correctIndex: 2
          }
        ]
      }
    ],
    createdAt: new Date().toISOString()
  }
];

export async function seedInitialCoursesIfEmpty() {
  try {
    const coursesCol = collection(db, "courses");
    const snapshot = await getDocs(coursesCol);
    
    if (snapshot.empty) {
      console.log("[SEEDER] Courses collection is empty. Seeding templates...");
      const batch = writeBatch(db);
      
      for (const course of INITIAL_COURSES) {
        const docRef = doc(db, "courses", course.id);
        batch.set(docRef, course);
      }
      
      await batch.commit();
      console.log("[SEEDER] Successfully seeded initial courses into Firestore!");
    } else {
      console.log("[SEEDER] Courses database is already populated. Skipping seeder.");
    }
  } catch (err) {
    console.error("[SEEDER] Error seeding database:", err);
  }
}
