# 🗳️ Simple Voting System

> A decentralized voting smart contract built with Clarity for the Stacks blockchain

[![Stacks](https://img.shields.io/badge/Stacks-Blockchain-purple?style=for-the-badge&logo=stacks)](https://stacks.co)
[![Clarity](https://img.shields.io/badge/Clarity-Smart%20Contract-orange?style=for-the-badge)](https://clarity-lang.org)
[![MIT License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](https://choosealicense.com/licenses/mit/)

## ✨ Features

- 📝 **Proposal Creation** - Anyone can create proposals with custom duration
- 🗳️ **Democratic Voting** - Simple yes/no voting mechanism  
- 🔒 **One Vote Per User** - Each account limited to one vote per proposal
- ⏰ **Time-based Finalization** - Proposals automatically close after deadline
- 🛡️ **Immutable Results** - Finalized results are permanently locked on-chain

## 🏗️ Project Structure

```
voting-system/
├── 📁 contracts/
│   └── voting.clar              # Main Clarity smart contract
├── 📁 tests/
│   └── voting.test.ts           # Vitest + Clarinet tests
├── 📁 scripts/
│   ├── deploy-testnet.ts        # Testnet deployment
│   ├── deploy-mainnet.ts        # Mainnet deployment
│   └── initialize-contracts.ts  # Contract initialization
├── 📁 docs/
│   ├── CONTRACT_GUIDE.md        # Technical documentation
│   ├── DEPLOYMENT.md            # Deployment guide
│   └── SECURITY.md              # Security considerations
├── Clarinet.toml                # Project configuration
└── package.json                 # Dependencies & scripts
```

## 🚀 Quick Start

### Prerequisites

Make sure you have the following installed:

- **Node.js** v20+ 
- **Clarinet CLI** - [Installation Guide](https://docs.hiro.so/clarinet)
- **Funded Stacks Account** - Get testnet STX from [faucet](https://explorer.stacks.co/sandbox/faucet)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd voting-system

# Install dependencies
npm install

# Verify contract syntax
clarinet check
```

## 🧪 Testing

Run the comprehensive test suite:

```bash
# Run all tests
npm test

# Run specific test file
npx vitest run tests/voting.test.ts

# Run tests in watch mode
npm run test:watch
```

## 🚢 Deployment

### 🔧 Testnet Deployment

Perfect for development and testing:

1. **Configure Settings**
   ```bash
   # Add your credentials to settings/Testnet.toml
   [accounts.deployer]
   mnemonic = "your testnet mnemonic here"
   ```

2. **Fund Your Account**
   - Visit the [Stacks Testnet Faucet](https://explorer.stacks.co/sandbox/faucet)
   - Request STX for your deployer address

3. **Deploy Contract**
   ```bash
   npm run deploy:testnet
   ```

### 🌐 Mainnet Deployment

⚠️ **Warning**: Mainnet deployments are permanent and require real STX!

1. **Configure Settings**
   ```bash
   # Add your credentials to settings/Mainnet.toml
   [accounts.deployer]
   mnemonic = "your mainnet mnemonic here"
   ```

2. **Ensure Sufficient Balance**
   - Verify your deployer address has enough STX for deployment fees

3. **Deploy Contract**
   ```bash
   npm run deploy:mainnet
   ```

## 📖 Usage Examples

### Creating a Proposal

```clarity
;; Create a proposal that lasts 100 blocks
(contract-call? .voting create-proposal 
  u"Proposal Title" 
  u"Detailed description of the proposal" 
  u100)
```

### Casting a Vote

```clarity
;; Vote YES on proposal #0
(contract-call? .voting vote u0 true)

;; Vote NO on proposal #1  
(contract-call? .voting vote u1 false)
```

### Finalizing Results

```clarity
;; Finalize proposal #0 after deadline
(contract-call? .voting finalize u0)
```

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [📋 Contract Guide](docs/CONTRACT_GUIDE.md) | Technical contract documentation |
| [🚀 Deployment Guide](docs/DEPLOYMENT.md) | Step-by-step deployment instructions |
| [🛡️ Security Guide](docs/SECURITY.md) | Security considerations and best practices |

## 🛠️ Development Scripts

```bash
# Development
npm run dev          # Start development environment
npm run check        # Check contract syntax
npm run format       # Format code

# Testing  
npm test             # Run all tests
npm run test:watch   # Watch mode testing
npm run coverage     # Generate test coverage

# Deployment
npm run deploy:testnet   # Deploy to testnet
npm run deploy:mainnet   # Deploy to mainnet
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🔒 Security

This contract has been designed with security in mind, but has not undergone a formal audit. Please review the [Security Guide](docs/SECURITY.md) before deploying to mainnet.

**Report security vulnerabilities**: security@yourproject.com

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Stacks Foundation](https://stacks.org) for the blockchain infrastructure
- [Hiro](https://hiro.so) for development tools and documentation
- The Clarity language team for the smart contract platform

---

<div align="center">
  <strong>Built with ❤️ for the Stacks ecosystem</strong>
</div>