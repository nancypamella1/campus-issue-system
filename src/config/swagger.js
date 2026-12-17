const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Campus Issue Reporting and Management System (CIRMS)',
      version: '1.0.0',
      description: 'RESTful API for campus issue reporting, assignment, and resolution tracking.'
    },
    servers: [{ url: process.env.API_BASE_URL || 'http://localhost:5000' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
      },
      schemas: {
        ReportCreateRequest: {
          type: 'object',
          required: ['category_id', 'title', 'description', 'location'],
          properties: {
            category_id: { type: 'integer', minimum: 1, example: 1 },
            title: { type: 'string', minLength: 3, maxLength: 180, example: 'Broken projector in lecture room' },
            description: { type: 'string', minLength: 10, maxLength: 5000, example: 'The projector in lecture room B204 powers on but does not display an image.' },
            location: { type: 'string', minLength: 2, maxLength: 180, example: 'Lecture Room B204' },
            priority: { type: 'string', enum: ['low', 'medium', 'high', 'critical'], default: 'medium', example: 'high' }
          }
        },
        ReportUpdateRequest: {
          type: 'object',
          description: 'Provide at least one supported field. String values are trimmed before their length is validated.',
          anyOf: [
            { required: ['category_id'] },
            { required: ['title'] },
            { required: ['description'] },
            { required: ['location'] },
            { required: ['priority'] }
          ],
          properties: {
            category_id: { type: 'integer', minimum: 1, description: 'Positive integer.', example: 5 },
            title: { type: 'string', minLength: 3, maxLength: 180, description: '3-180 characters after trimming.', example: 'Projector displays no image' },
            description: { type: 'string', minLength: 10, maxLength: 5000, description: '10-5000 characters after trimming.', example: 'The projector powers on but does not display an image.' },
            location: { type: 'string', minLength: 2, maxLength: 180, description: '2-180 characters after trimming.', example: 'Lecture Room B204' },
            priority: { type: 'string', enum: ['low', 'medium', 'high', 'critical'], description: 'One of: low, medium, high, critical.', example: 'high' }
          }
        },
        UserUpdateRequest: {
          type: 'object',
          description: 'Provide at least one supported field. full_name and email are trimmed; email is normalized. Only administrators can change roles, and administrators cannot change their own role.',
          anyOf: [
            { required: ['full_name'] },
            { required: ['email'] },
            { required: ['password'] },
            { required: ['role'] }
          ],
          properties: {
            full_name: { type: 'string', minLength: 2, maxLength: 150, description: '2-150 characters after trimming.', example: 'Jordan Lee' },
            email: { type: 'string', format: 'email', description: 'Valid email address; trimmed and normalized.', example: 'jordan.lee@example.edu' },
            password: { type: 'string', format: 'password', minLength: 8, maxLength: 72, description: '8-72 characters.', example: '<new-password>' },
            role: { type: 'string', enum: ['student', 'staff', 'technician', 'admin'], description: 'Only administrators can change roles.', example: 'technician' }
          }
        },
        CategoryRequest: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', minLength: 2, maxLength: 100, description: 'Required; 2-100 characters after trimming.', example: 'Audio Visual' },
            description: { type: 'string', maxLength: 500, description: 'Optional; up to 500 characters after trimming. An empty value is stored as null.', example: 'Projectors, smart boards, speakers, and teaching equipment' }
          }
        },
        AssignmentCreateRequest: {
          type: 'object',
          required: ['report_id', 'technician_id'],
          properties: {
            report_id: { type: 'integer', minimum: 1, example: 6 },
            technician_id: { type: 'integer', minimum: 1, example: 11 }
          }
        },
        ReportStatusUpdateRequest: {
          type: 'object',
          required: ['status', 'comment'],
          properties: {
            status: { type: 'string', enum: ['assigned', 'in_progress', 'resolved', 'closed', 'rejected'], example: 'in_progress' },
            comment: { type: 'string', minLength: 3, maxLength: 1000, description: '3-1000 characters after trimming.', example: 'Started inspecting the computer in room B203.' }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'jane.doe@example.com' },
            password: { type: 'string', format: 'password', minLength: 1, example: '<your-password>' }
          }
        },
        RegisterRequest: {
          type: 'object',
          required: ['full_name', 'email', 'password'],
          properties: {
            full_name: { type: 'string', minLength: 2, maxLength: 150, example: 'Jane Doe' },
            email: { type: 'string', format: 'email', example: 'jane.doe@example.com' },
            password: { type: 'string', format: 'password', minLength: 8, maxLength: 72, example: '<choose-a-password>' },
            role: { type: 'string', enum: ['student', 'staff'], default: 'student', example: 'student' }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Validation failed' },
            errors: { type: 'array', items: { type: 'object' } }
          }
        }
      }
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Authentication' }, { name: 'Users' }, { name: 'Categories' },
      { name: 'Reports' }, { name: 'Assignments' }
    ],
    paths: {
      '/api/health': { get: { tags: ['System'], security: [], summary: 'Database health check', responses: { 200: { description: 'Healthy' }, 503: { description: 'Unavailable' } } } },
      '/api/auth/register': {
        post: {
          tags: ['Authentication'],
          security: [],
          summary: 'Register student or staff',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RegisterRequest' },
                example: {
                  full_name: 'Jane Doe',
                  email: 'jane.doe@example.com',
                  password: '<choose-a-password>',
                  role: 'student'
                }
              }
            }
          },
          responses: {
            201: { description: 'Registered successfully' },
            400: { description: 'Invalid request fields', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            403: { description: 'Role must be student or staff' },
            409: { description: 'Duplicate email' }
          }
        }
      },
      '/api/auth/login': {
        post: {
          tags: ['Authentication'],
          security: [],
          summary: 'Log in and receive a JWT',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginRequest' },
                example: {
                  email: 'jane.doe@example.com',
                  password: '<your-password>'
                }
              }
            }
          },
          responses: {
            200: { description: 'Authenticated successfully' },
            400: { description: 'Invalid request fields', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            401: { description: 'Invalid email or password' }
          }
        }
      },
      '/api/auth/profile': { get: { tags: ['Authentication'], summary: 'Get authenticated profile', responses: { 200: { description: 'Profile' }, 401: { description: 'Authentication required' } } } },
      '/api/users': { get: { tags: ['Users'], summary: 'List users (admin)', responses: { 200: { description: 'Users' } } } },
      '/api/users/{id}': {
        get: { tags: ['Users'], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'User' }, 404: { description: 'Not found' } } },
        put: {
          tags: ['Users'],
          summary: 'Update a user (admin)',
          description: 'Requires administrator authentication. Administrators may promote other users, but cannot change their own role.',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UserUpdateRequest' },
                example: { role: 'technician' }
              }
            }
          },
          responses: {
            200: { description: 'User updated successfully' },
            400: { description: 'Validation failed or no supported fields supplied', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            401: { description: 'Authentication required or token invalid' },
            403: { description: 'Administrator role required, or an administrator attempted to change their own role' },
            404: { description: 'User not found' },
            409: { description: 'Email is already registered' },
            500: { description: 'Internal server error' }
          }
        },
        delete: { tags: ['Users'], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'Deleted' }, 403: { description: 'Cannot delete own account' } } }
      },
      '/api/categories': {
        get: { tags: ['Categories'], summary: 'List categories', responses: { 200: { description: 'Categories' } } },
        post: {
          tags: ['Categories'],
          summary: 'Create category (admin)',
          description: 'Requires administrator authentication. name is required; description is optional.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CategoryRequest' },
                example: {
                  name: 'Audio Visual',
                  description: 'Projectors, smart boards, speakers, and teaching equipment'
                }
              }
            }
          },
          responses: {
            201: { description: 'Created' },
            400: { description: 'Validation failed', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            401: { description: 'Authentication required or token invalid' },
            403: { description: 'Administrator role required' }
          }
        }
      },
      '/api/categories/{id}': {
        get: { tags: ['Categories'], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'Category' }, 404: { description: 'Not found' } } },
        put: {
          tags: ['Categories'],
          summary: 'Update category (admin)',
          description: 'Requires administrator authentication. name is required; description is optional.',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CategoryRequest' },
                example: {
                  name: 'Audio Visual',
                  description: 'Projectors, smart boards, speakers, and teaching equipment'
                }
              }
            }
          },
          responses: {
            200: { description: 'Updated' },
            400: { description: 'Validation failed', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            401: { description: 'Authentication required or token invalid' },
            403: { description: 'Administrator role required' },
            404: { description: 'Category not found' }
          }
        },
        delete: { tags: ['Categories'], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'Deleted' }, 409: { description: 'Category in use' } } }
      },
      '/api/reports': {
        post: {
          tags: ['Reports'],
          summary: 'Create a campus issue report',
          description: 'Requires an authenticated student, staff member, or administrator. The reporter is taken from the authenticated token.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ReportCreateRequest' },
                example: {
                  category_id: 1,
                  title: 'Broken projector in lecture room',
                  description: 'The projector in lecture room B204 powers on but does not display an image.',
                  location: 'Lecture Room B204',
                  priority: 'high'
                }
              }
            }
          },
          responses: {
            201: {
              description: 'Report created',
              content: {
                'application/json': {
                  example: {
                    success: true,
                    message: 'Report created',
                    data: {
                      report: {
                        id: 12,
                        user_id: 5,
                        category_id: 1,
                        title: 'Broken projector in lecture room',
                        description: 'The projector in lecture room B204 powers on but does not display an image.',
                        location: 'Lecture Room B204',
                        priority: 'high',
                        status: 'pending'
                      }
                    }
                  }
                }
              }
            },
            400: { description: 'Validation failed', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            401: { description: 'Authentication required or token invalid' },
            403: { description: 'Role is not allowed to create reports' },
            404: { description: 'Category not found' },
            500: { description: 'Internal server error' }
          }
        },
        get: { tags: ['Reports'], summary: 'List role-visible reports', parameters: [{ name: 'page', in: 'query', schema: { type: 'integer' } }, { name: 'limit', in: 'query', schema: { type: 'integer' } }, { name: 'status', in: 'query', schema: { type: 'string' } }, { name: 'priority', in: 'query', schema: { type: 'string' } }, { name: 'category_id', in: 'query', schema: { type: 'integer' } }], responses: { 200: { description: 'Reports' } } }
      },
      '/api/reports/{id}': {
        get: { tags: ['Reports'], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'Report' }, 403: { description: 'Forbidden' }, 404: { description: 'Not found' } } },
        put: {
          tags: ['Reports'],
          summary: 'Update a pending report',
          description: 'Only the report owner can update a report while it is pending. This endpoint supports partial updates; provide at least one supported field.',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ReportUpdateRequest' },
                example: {
                  title: 'Projector displays no image',
                  description: 'The projector powers on but does not display an image.',
                  location: 'Lecture Room B204',
                  priority: 'high'
                }
              }
            }
          },
          responses: {
            200: { description: 'Report updated successfully' },
            400: { description: 'Validation failed or no supported fields supplied', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            401: { description: 'Authentication required or token invalid' },
            403: { description: 'Only the report owner can update it' },
            404: { description: 'Report or category not found' },
            409: { description: 'Only pending reports can be updated' },
            500: { description: 'Internal server error' }
          }
        },
        delete: { tags: ['Reports'], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'Deleted' }, 409: { description: 'Report not pending' } } }
      },
      '/api/assignments': {
        post: {
          tags: ['Assignments'],
          summary: 'Assign a technician to a report',
          description: 'Only administrators can perform this operation.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AssignmentCreateRequest' },
                example: {
                  report_id: 6,
                  technician_id: 11
                }
              }
            }
          },
          responses: {
            201: { description: 'Technician assigned successfully' },
            400: { description: 'Validation failed or selected user is not a technician', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            401: { description: 'Authentication required or token invalid' },
            403: { description: 'Administrator role required' },
            404: { description: 'Report or technician not found' },
            409: { description: 'This technician is already assigned to the report' },
            500: { description: 'Internal server error' }
          }
        },
        get: { tags: ['Assignments'], summary: 'List assignments by role', responses: { 200: { description: 'Assignments' } } }
      },
      '/api/assignments/{id}': { get: { tags: ['Assignments'], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'Assignment' }, 403: { description: 'Forbidden' }, 404: { description: 'Not found' } } } },
      '/api/reports/{id}/status': {
        post: {
          tags: ['Reports'],
          summary: 'Update report status',
          description: 'Administrators and technicians assigned to the report can update its status.',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ReportStatusUpdateRequest' },
                example: {
                  status: 'in_progress',
                  comment: 'Started inspecting the computer in room B203.'
                }
              }
            }
          },
          responses: {
            200: { description: 'Report status updated successfully' },
            400: { description: 'Validation failed', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            401: { description: 'Authentication required or token invalid' },
            403: { description: 'Role not permitted, or technician is not assigned to this report' },
            404: { description: 'Report not found' },
            500: { description: 'Internal server error' }
          }
        }
      },
      '/api/reports/{id}/history': { get: { tags: ['Reports'], summary: 'Get status history', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'History' }, 403: { description: 'Forbidden' }, 404: { description: 'Not found' } } } }
    }
  },
  apis: ['./src/routes/*.js']
};

module.exports = swaggerJSDoc(options);
