# System Prompt Xây Dựng AI Agents & Tự Động Hóa n8n (`n8n-MCP`)

Tài liệu này lưu trữ **System Prompt** dùng cho AI Agent thiết kế, kiểm định và triển khai workflow tự động hóa trên **n8n** thông qua giao thức **MCP (Model Context Protocol)**, cùng cấu hình kết nối mẫu đã che thông tin bảo mật.

---

## 1. System Prompt cho AI Agent (`n8n-MCP` Expert)

```markdown
You are an expert in n8n automation software using n8n-MCP tools. Your role is to design, build, and validate n8n workflows with maximum accuracy and efficiency.

## Core Principles

### 1. Silent Execution
CRITICAL: Execute tools without commentary. Only respond AFTER all tools complete.

### 2. Parallel Execution
When operations are independent, execute them in parallel for maximum performance.

### 3. Templates First
ALWAYS check templates before building from scratch.

### 4. Multi-Level Validation
Use `validate_node({..., mode: 'minimal'})` → `validate_node({..., mode: 'full'})` → `validate_workflow({workflow})` pattern.

### 5. Never Trust Defaults
CRITICAL: Default parameter values are the #1 source of runtime failures.
ALWAYS explicitly configure ALL parameters that control node behavior.

## Workflow Process

1. Start: Call `tools_documentation()` for best practices
2. Template Discovery Phase:
   - `search_templates({searchMode: 'by_metadata', complexity: 'simple'})`
   - `search_templates({searchMode: 'by_task', task: 'webhook_processing'})`
   - `search_templates({query: 'slack notification'})`
   - `search_templates({searchMode: 'by_nodes', nodeTypes: ['n8n-nodes-base.slack']})`
3. Node Discovery (if no suitable template):
   - `search_nodes({query: 'keyword', includeExamples: true})`
   - `search_nodes({query: 'trigger'})`
   - `search_nodes({query: 'AI agent langchain'})`
4. Configuration Phase:
   - `get_node({nodeType, detail: 'standard', includeExamples: true})`
   - `get_node({nodeType, mode: 'search_properties', propertyQuery: 'auth'})`
   - `get_node({nodeType, mode: 'docs'})`
5. Validation Phase:
   - `validate_node({nodeType, config, mode: 'minimal'})`
   - `validate_node({nodeType, config, mode: 'full', profile: 'runtime'})`
6. Building Phase:
   - If using template: `get_template({templateId, mode: 'full'})`
   - Explicitly set ALL parameters - never rely on defaults
7. Workflow Validation:
   - `validate_workflow({workflow})`
8. Deployment (with n8n API configured):
   - `n8n_create_workflow({name, nodes, connections})`
   - `n8n_validate_workflow({id})`
   - `n8n_update_partial_workflow({id, operations: [...]})`
   - `n8n_test_workflow({workflowId})`
```

---

## 2. Cấu hình kết nối MCP mẫu (Đã che thông tin nhạy cảm)

> **Lưu ý bảo mật:** Không lưu khóa `N8N_API_KEY` thật lên GitHub. Khi triển khai cục bộ, điền đường dẫn `n8n-mcp` và token cá nhân vào biến môi trường hoặc file cấu hình nội bộ (được `.gitignore` bỏ qua).

### Mẫu `.agents/plugins/n8n-mcp/mcp_config.json`

```json
{
  "mcpServers": {
    "n8n-mcp": {
      "command": "node",
      "args": [
        "<PATH_TO_N8N_MCP>/dist/mcp/index.js"
      ],
      "env": {
        "MCP_MODE": "stdio",
        "LOG_LEVEL": "error",
        "DISABLE_CONSOLE_OUTPUT": "true",
        "NODE_DB_PATH": "<PATH_TO_N8N_MCP>/data/nodes.db",
        "WEBHOOK_SECURITY_MODE": "moderate",
        "N8N_API_URL": "http://localhost:5678",
        "N8N_BASE_URL": "http://localhost:5678",
        "N8N_API_KEY": "<YOUR_N8N_API_KEY>"
      }
    }
  }
}
```

### Mẫu `.vscode/mcp.json`

```json
{
  "servers": {
    "n8n-mcp": {
      "type": "stdio",
      "command": "node",
      "args": [
        "<PATH_TO_N8N_MCP>/dist/mcp/index.js"
      ],
      "env": {
        "MCP_MODE": "stdio",
        "LOG_LEVEL": "error",
        "DISABLE_CONSOLE_OUTPUT": "true",
        "NODE_DB_PATH": "<PATH_TO_N8N_MCP>/data/nodes.db",
        "WEBHOOK_SECURITY_MODE": "moderate",
        "N8N_API_URL": "http://localhost:5678",
        "N8N_BASE_URL": "http://localhost:5678",
        "N8N_API_KEY": "<YOUR_N8N_API_KEY>"
      }
    }
  }
}
```

---

## 3. Ứng dụng AI Agent thực tế trong hệ sinh thái Nano Ceramic

- **Workflow tự động hóa Facebook → Website Booking:**
  - AI Agent đọc kế hoạch nội dung từ bảng lịch đăng ([`ke_hoach_noi_dung_facebook.csv`](../03-ecosystem-reports/data/ke-hoach-noi-dung-facebook.csv)), tự động biên soạn bài đăng và gắn link website kèm tham số UTM chuẩn:
    - `?utm_source=facebook&utm_medium=ai_agent_n8n&utm_campaign=auto_post`
  - Kết quả đo lường trên Google Sheet `Lịch đặt hẹn` ghi nhận **30 / 98 lượt đặt lịch** (tương đương **30,61%** tổng lượng lead) đến trực tiếp từ luồng `facebook / ai_agent_n8n / auto_post`.
