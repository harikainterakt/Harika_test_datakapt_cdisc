# Datakapt CDISC Platform

## Overview

This is a comprehensive full-stack web application built for complete study lifecycle management, covering both nonclinical and clinical phases from pre-clinical research through regulatory submission. The platform integrates CDISC (Clinical Data Interchange Standards Consortium) standards including SEND (Standard for Exchange of Nonclinical Data) for preclinical studies and traditional clinical standards (CDASH, SDTM, ADaM) for clinical trials. The platform provides end-to-end automation for the entire study pipeline including protocol analysis, data collection, mapping, validation, and submission preparation.

## User Preferences

Preferred communication style: Simple, everyday language.
Product scope: Single study product covering complete pipeline from pre-clinical (SEND) through clinical submission.
Architecture preference: Integrated workflow spanning nonclinical and clinical phases.

## Enhancement Roadmap (January 2025)

### **Immediate Priorities (Block Revenue)**
1. ✅ **Audit Trail & 21 CFR Part 11** - Required for regulated studies
2. ✅ **ODM Integration** - Essential for EDC connectivity  
3. ✅ **Import/Export Enhancement** - Critical for real-world usage
4. ✅ **Multi-user Collaboration** - Expected in enterprise software
5. 🔄 **Regulatory Submission Package Generation** - Complete regulatory submission preparation

### **Next Phase (Competitive Advantage)**
5. External system integrations (EDC, Lab, Statistical)
6. Analytics dashboards and reporting
7. Template library and reusability
8. RESTful API layer
9. Version control and change management

### **Future Enhancements (Market Leadership)**
10. Advanced AI features and predictive analytics
11. Mobile apps and offline capability
12. Global multi-site support
13. Industry benchmarking and portfolio management

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **UI Library**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with custom clinical-themed design tokens
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon serverless PostgreSQL
- **File Uploads**: Multer for handling multipart/form-data
- **Session Management**: Built-in session handling with PostgreSQL storage

### Development Setup
- **Monorepo Structure**: Shared schemas and types between client and server
- **Hot Reload**: Vite development server with HMR
- **TypeScript**: Strict configuration with path aliases
- **Build Process**: Separate client (Vite) and server (esbuild) builds

## Key Components

### Database Schema
The application uses a relational database with the following core entities:
- **Organizations**: Multi-tenant organization structure
- **Users**: User authentication and role management
- **Projects**: Clinical trial projects with metadata
- **Protocol Documents**: Uploaded protocol files with AI analysis
- **CDASH Forms**: Generated data collection forms
- **SDTM Domains**: Standard data tabulation mappings
- **Validation Results**: Compliance validation outcomes
- **File Uploads**: General file management system
- **SEND Domains**: Nonclinical domain definitions (DM, EX, LB, MA, MI, etc.)
- **SEND Animals**: Animal demographics and treatment information
- **SEND Findings**: Pathology findings with INHAND terminology
- **SEND Lab Data**: Laboratory test results and measurements
- **SEND Validation**: Compliance validation for nonclinical data

### Core Services
1. **Project Management**: Create and manage complete study projects (preclinical + clinical)
2. **Protocol Processing**: Upload and AI-analyze both nonclinical and clinical protocols
3. **SEND Module**: Comprehensive nonclinical data standardization with full SEND domain support
4. **CDASH Generation**: Automated clinical form creation from protocols
5. **SDTM Mapping**: Transform clinical data to standard domains
6. **ADaM Processing**: Analysis-ready datasets for statistical analysis
7. **Validation Engine**: Compliance checking across SEND and clinical standards
8. **Submission Preparation**: Complete regulatory submission packages
9. **File Management**: Secure upload and storage system

### Planned Enhancements (2025 Roadmap)
10. **ODM Integration**: XML parser/generator for EDC system connectivity
11. **Audit Trail System**: 21 CFR Part 11 compliance with electronic signatures
12. **Multi-User Collaboration**: Real-time editing, comments, and approval workflows
13. **Advanced Import/Export**: Bulk data processing and multiple format support
14. **Analytics Dashboard**: Study progress metrics and predictive analytics
15. **Template Library**: Pre-built study templates and reusable components
16. **RESTful API**: Public API with OAuth2 and webhook support
17. **External Integrations**: EDC, Lab systems, and statistical software connectors

### UI Components
- **Navigation**: Top-level navigation with user management
- **Progress Tracking**: Visual workflow progress indicators
- **File Upload**: Drag-and-drop file handling with validation
- **Educational Tooltips**: CDISC concept explanations
- **Validation Results**: Interactive compliance reporting
- **Forms**: Dynamic form generation and editing

## Data Flow

### Primary Workflow
1. **Project Creation**: Users create comprehensive study projects
2. **Preclinical Phase**: 
   - Upload nonclinical protocols and data
   - SEND domain mapping and standardization
   - Preclinical data validation
3. **Clinical Phase**:
   - Protocol upload and analysis with integrated optimization
   - CDASH form generation
   - SDTM mapping for clinical domains
   - ADaM dataset creation
4. **Integrated Validation**: Cross-phase compliance checking
5. **Submission Package**: Complete regulatory submission preparation

### API Architecture
- RESTful API endpoints following `/api/projects/{id}/{resource}` pattern
- File upload endpoints with type validation
- Error handling with structured response format
- Session-based authentication

## External Dependencies

### Core Dependencies
- **Database**: Neon PostgreSQL with connection pooling
- **ORM**: Drizzle ORM for type-safe database operations
- **UI**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS for utility-first styling
- **Build**: Vite for frontend, esbuild for backend

### Development Dependencies
- **TypeScript**: Full type safety across the stack
- **ESLint/Prettier**: Code quality and formatting
- **Replit Integration**: Development environment support

### External Services
- **Database**: Supabase PostgreSQL with connection pooling
- **AI/ML**: Claude 4.0 Sonnet for Standards Assistant and protocol analysis
- **CDISC Standards**: Reference data for domain mappings
- **File Storage**: Local file system with configurable paths

## Deployment Strategy

### Development
- **Local Development**: Vite dev server with proxy to Express backend
- **Hot Reload**: Full-stack development with automatic rebuilds
- **Environment Variables**: Database connection and configuration

### Production Build
- **Frontend**: Vite builds to `dist/public` directory
- **Backend**: esbuild bundles server to `dist/index.js`
- **Static Serving**: Express serves built frontend assets
- **Database**: Drizzle migrations for schema management

### Environment Configuration
- **Database**: Configurable PostgreSQL connection
- **File Storage**: Configurable upload directory
- **Session**: Database-backed session storage
- **CORS**: Development-friendly CORS configuration

The application is designed as a comprehensive study lifecycle platform integrating SEND and clinical CDISC standards with AI/ML optimization, regulatory compliance features, and enterprise-level scalability for complete preclinical-to-submission workflows.