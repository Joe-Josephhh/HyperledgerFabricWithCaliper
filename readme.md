# Hyperledger Fabric with Caliper

## About the Project

This project demonstrates how to set up **Hyperledger Fabric** and use **Hyperledger Caliper** to benchmark blockchain performance.

The first experiment tests the performance of the `ReadAsset` transaction using two Caliper workers.

## Technologies Used

- Hyperledger Fabric – Permissioned blockchain network.
- Hyperledger Caliper 0.7.1 – Blockchain performance benchmarking.
- Fabric Gateway – Connects Caliper to Fabric.
- JavaScript – Workload implementation.
- Node.js and npm – Dependency management.
- Docker – Runs Fabric network components.
- GitHub Codespaces – Development environment.

## 1. Project Setup

Created a project repository and prepared the Fabric samples.

Created a separate Caliper workspace:

```bash
mkdir caliper-workspace
cd caliper-workspace
npm init -y
npm install --omit=dev @hyperledger/caliper-cli@0.7.1
```

Created the required folders:

```bash
mkdir networks benchmarks workload
```

## 2. Caliper Binding

Installed the Fabric Gateway dependencies and bound Caliper to Fabric:

```bash
npx caliper bind --caliper-bind-sut fabric:fabric-gateway
```

## 3. Network Configuration

Created:

`networks/test-network.yaml`

Configured:
- Fabric network name and channel (`mychannel`).
- Chaincode name (`basic`).
- Organization identity (`Org1MSP`).
- User1 certificate and private-key file paths.
- Org1 connection profile.

## 4. Workload Implementation

Created:

`workload/readAsset.js`

Implemented three phases:

1. **Initialization:** Each worker creates 10 assets using `CreateAsset`.
2. **Benchmarking:** Workers repeatedly execute `ReadAsset` on randomly selected assets.
3. **Cleanup:** Deletes the test assets using `DeleteAsset`.

## 5. Benchmark Configuration

Created:

`benchmarks/benchmark.yaml`

Configured:
- 2 workers.
- 1 benchmark round.
- 10-second transaction duration.
- Fixed-load rate control.
- `ReadAsset` workload.
- 10 assets per worker.

## 6. Running the Benchmark

Executed the following command:

```bash
npx caliper launch manager \
  --caliper-workspace . \
  --caliper-benchconfig benchmarks/benchmark.yaml \
  --caliper-networkconfig networks/test-network.yaml
```

Caliper successfully connected to the Fabric network, executed the workload and generated an HTML report.

## 7. First Benchmark Results

| Metric | Result |
|---|---:|
| Successful transactions | 1,562 |
| Failed transactions | 0 |
| Send rate | 162.6 TPS |
| Throughput | 162.5 TPS |
| Average latency | 0.01 seconds |
| Maximum latency | 0.08 seconds |
| Benchmark duration | 10.115 seconds |

**Note:** These are the results of the first experiment, not a final network capacity measurement.

## 8. Project Structure

```text
HyperledgerFabricWithCaliper/
│
├── fabric-samples/
│
├── caliper-workspace/
│   ├── benchmarks/
│   │   └── benchmark.yaml
│   │
│   ├── networks/
│   │   └── test-network.yaml
│   │
│   ├── workload/
│   │   └── readAsset.js
│   │
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

## 9. Git Configuration

Added `.gitignore` rules to exclude:
- `node_modules`
- Generated Fabric identities and private keys
- Generated channel artifacts
- Temporary files and logs
- Generated Caliper report

**Important:** The network configuration references local identity files. Do not publish private keys or certificates to GitHub.

## Conclusion

Successfully configured Hyperledger Fabric with Hyperledger Caliper, implemented a JavaScript workload, executed the first performance benchmark and generated an HTML performance report.




# Running and Modifying Caliper Benchmarks

## 1. Navigate to the workspace

```bash
cd /workspaces/HyperledgerFabricWithCaliper/caliper-workspace
```

## 2. Check the Fabric network

```bash
docker ps
```

Ensure the Fabric peers and orderer are running.

## 3. Modify benchmark settings

Open:

`benchmarks/benchmark.yaml`

You can modify:
- `number`: Number of Caliper workers.
- `txDuration`: Benchmark duration in seconds.
- `transactionLoad`: Configured transaction load.
- `assets`: Number of test assets created per worker.

## 4. Modify the workload

Open:

`workload/readAsset.js`

This file controls which chaincode functions Caliper executes.

Currently, it:
1. Creates test assets before benchmarking.
2. Repeatedly calls `ReadAsset`.
3. Deletes the test assets after benchmarking.

To test another operation, modify the workload's transaction function and arguments.

## 5. Run the benchmark

```bash
npx caliper launch manager \
  --caliper-workspace . \
  --caliper-benchconfig benchmarks/benchmark.yaml \
  --caliper-networkconfig networks/test-network.yaml
```

## 6. View results

Open the generated:

`report.html`

Check:
- Successful transactions
- Failed transactions
- Throughput (TPS)
- Average latency
- Minimum latency
- Maximum latency

## 7. Repeat experiments

Change one benchmark setting at a time, save the file, and run the same command again.

Record each experiment's results separately to compare performance.

**Note:** The current workload uses Org1's User1 identity and the `basic` chaincode on `mychannel`. Make sure the Fabric network remains running before launching Caliper.
