# Security-First Development Workflow

> **Core Memory**: This document establishes security-first practices for all Node.js/Python projects going forward.

## **Environment Isolation Strategy**

### **Python Projects (using pyenv + uv)**
```bash
# 1. Set Python version for project
pyenv install 3.11.9  # or latest stable
pyenv local 3.11.9     # creates .python-version
echo "3.11.9" > .python-version

# 2. Create isolated environment with uv
uv venv .venv --python 3.11.9
source .venv/bin/activate  # or use: uv run

# 3. Install dependencies securely
uv pip install -r requirements.txt --verify-hashes
uv pip audit  # check for vulnerabilities
```

### **Node.js Projects (using fnm + npm)**
```bash
# 1. Set Node.js version for project  
fnm install 18.20.4    # LTS version
echo "18.20.4" > .nvmrc
fnm use                # uses .nvmrc

# 2. Configure security settings
cat > .npmrc << 'EOF'
audit-level=moderate
fund=false
save-exact=true
engine-strict=true
save-prefix=""
scripts-prepend-node-path=true
package-lock=true
loglevel=warn
EOF

# 3. Add engines to package.json
{
  "engines": {
    "node": "18.20.4",
    "npm": ">=10.0.0"
  }
}

# 4. Install and audit dependencies
npm install --production --audit --no-fund
npm audit
npm audit fix  # apply safe fixes only
```

## **Dependency Security Process**

### **Before Installing Any Package**
1. **Research the package:**
   ```bash
   # Check package info
   npm info <package-name>
   
   # Check GitHub stars, issues, last update
   # Review maintainers and license
   # Look for known vulnerabilities
   ```

2. **Use exact versions:**
   ```bash
   # Bad: "^1.0.0" (allows updates)
   # Good: "1.0.0" (exact version)
   ```

### **After Installation**
1. **Audit immediately:**
   ```bash
   npm audit --audit-level=moderate
   npm audit fix --dry-run  # preview changes
   npm audit fix            # apply safe fixes
   ```

2. **Document acceptable risks:**
   ```bash
   # Create .audit-ci.json for known dev-only vulnerabilities
   {
     "allowlist": ["GHSA-xxxx-xxxx-xxxx"],
     "_comment": "Dev-only vulnerability in build tools"
   }
   ```

## **Security Configuration Files**

### **.nvmrc** - Node.js Version Lock
```
18.20.4
```

### **.npmrc** - npm Security Settings
```ini
audit-level=moderate
fund=false
save-exact=true
engine-strict=true
save-prefix=""
scripts-prepend-node-path=true
package-lock=true
loglevel=warn
```

### **.audit-ci.json** - Vulnerability Allowlist
```json
{
  "moderate": true,
  "high": true, 
  "critical": true,
  "allowlist": [],
  "report-type": "important",
  "skip-dev": false
}
```

## **Project Initialization Checklist**

### **Every New Project Must Have:**
- [ ] **Environment isolation** (`fnm use` + `.nvmrc` OR `pyenv local` + `.python-version`)
- [ ] **Exact dependency versions** (no `^` or `~`)
- [ ] **Security configuration** (`.npmrc` or equivalent)
- [ ] **Engine constraints** in `package.json`/`pyproject.toml`
- [ ] **Audit configuration** (`.audit-ci.json`)
- [ ] **Regular dependency updates** (monthly schedule)

## **Vulnerability Response Protocol**

### **When vulnerabilities are found:**

1. **Assess Impact:**
   - Production runtime vs dev-only
   - Severity level (critical/high/moderate/low)
   - Exploitability in our context

2. **Response Actions:**
   ```bash
   # Critical/High in production code:
   npm audit fix --force  # apply immediately, test thoroughly
   
   # Moderate/Low or dev-only:
   # Add to allowlist with justification
   # Schedule update in next maintenance window
   ```

3. **Documentation:**
   - Update `.audit-ci.json` with justification
   - Add comment explaining why allowlisted
   - Set reminder for re-evaluation

## **Supply Chain Security**

### **Package Verification:**
```bash
# Check package integrity
npm audit signatures

# Verify lock file integrity  
npm ci  # uses exact versions from lock file

# Use npm shrinkwrap for critical projects
npm shrinkwrap
```

### **Regular Maintenance:**
```bash
# Monthly security review:
npm outdated
npm audit
npm update --save-exact  # update with exact versions

# Quarterly dependency review:
# Review all dependencies for necessity
# Remove unused packages
# Update major versions with testing
```

## **Crisis Response**

### **If Compromised Package Detected:**
1. **Immediate isolation:**
   ```bash
   # Remove the package
   npm uninstall <compromised-package>
   
   # Clear npm cache
   npm cache clean --force
   
   # Regenerate lock file
   rm package-lock.json
   npm install
   ```

2. **Security assessment:**
   - Review recent commits for unexpected changes
   - Check for data exfiltration attempts
   - Audit system logs

3. **Recovery:**
   - Install clean version or alternative
   - Update all credentials/tokens
   - Notify team/stakeholders

---

## **Key Principles (Core Memory)**

1. **Always use environment isolation** - `fnm`/`nvm` for Node.js, `pyenv`+`uv` for Python
2. **Exact versions only** - No semver ranges in production
3. **Audit before and after** - Every install triggers security check
4. **Document risk decisions** - Allowlisted vulnerabilities need justification
5. **Regular maintenance** - Monthly audits, quarterly dependency reviews
6. **Fail fast on critical** - Block deployment on critical vulnerabilities

**This workflow is now established as the standard for all future development work.**
