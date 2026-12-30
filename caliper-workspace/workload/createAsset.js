'use strict';

const { WorkloadModuleBase } = require('@hyperledger/caliper-core');

class CreateAssetWorkload extends WorkloadModuleBase {

    constructor() {
        super();
        this.txIndex = 0;
        this.runPrefix = '';
        this.createdAssetIds = [];
    }

    // PHASE 1: Prepare per-worker unique prefix before benchmarking
    async initializeWorkloadModule(
        workerIndex,
        totalWorkers,
        roundIndex,
        roundArguments,
        sutAdapter,
        sutContext
    ) {
        await super.initializeWorkloadModule(
            workerIndex,
            totalWorkers,
            roundIndex,
            roundArguments,
            sutAdapter,
            sutContext
        );

        this.txIndex = 0;
        this.createdAssetIds = [];
        // Unique prefix per run and per worker so IDs never collide across workers or runs
        this.runPrefix = `createAsset_${this.workerIndex}_${Date.now()}`;
    }

    // PHASE 2: Benchmark CreateAsset with unique asset IDs
    async submitTransaction() {
        const assetID = `${this.runPrefix}_${this.txIndex++}`;

        await this.sutAdapter.sendRequests({
            contractId: this.roundArguments.contractId,
            contractFunction: 'CreateAsset',
            invokerIdentity: 'User1',
            contractArguments: [
                assetID,
                'blue',
                '20',
                `owner_${this.workerIndex}`,
                '500'
            ],
            readOnly: false
        });

        this.createdAssetIds.push(assetID);
    }

    // PHASE 3: Delete only the assets created by this worker in this round
    async cleanupWorkloadModule() {
        for (const assetID of this.createdAssetIds) {
            try {
                await this.sutAdapter.sendRequests({
                    contractId: this.roundArguments.contractId,
                    contractFunction: 'DeleteAsset',
                    invokerIdentity: 'User1',
                    contractArguments: [assetID],
                    readOnly: false
                });
            } catch (err) {
                console.warn(`Cleanup skipped for ${assetID}: ${err.message}`);
            }
        }
    }
}

// Caliper uses this factory to create workload instances
function createWorkloadModule() {
    return new CreateAssetWorkload();
}

module.exports.createWorkloadModule = createWorkloadModule;
