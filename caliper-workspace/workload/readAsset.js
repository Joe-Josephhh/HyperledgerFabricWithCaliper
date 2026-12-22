
'use strict';

const { WorkloadModuleBase } = require('@hyperledger/caliper-core');

class ReadAssetWorkload extends WorkloadModuleBase {

    constructor() {
        super();
    }

    // PHASE 1: Prepare assets before benchmarking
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

        // Create 10 assets for each worker
        for (let i = 0; i < this.roundArguments.assets; i++) {

            const assetID = `${this.workerIndex}_${i}`;

            console.log(`Creating asset: ${assetID}`);

            await this.sutAdapter.sendRequests({
                contractId: this.roundArguments.contractId,
                contractFunction: 'CreateAsset',
                invokerIdentity: 'User1',
                contractArguments: [
                    assetID,
                    'blue',
                    '20',
                    'student',
                    '500'
                ],
                readOnly: false
            });
        }
    }

    // PHASE 2: Actual performance testing
    async submitTransaction() {

        // Select a random asset belonging to this worker
        const randomId = Math.floor(
            Math.random() * this.roundArguments.assets
        );

        const assetID = `${this.workerIndex}_${randomId}`;

        await this.sutAdapter.sendRequests({
            contractId: this.roundArguments.contractId,
            contractFunction: 'ReadAsset',
            invokerIdentity: 'User1',
            contractArguments: [assetID],
            readOnly: true
        });
    }

    // PHASE 3: Delete test assets after benchmarking
    async cleanupWorkloadModule() {

        for (let i = 0; i < this.roundArguments.assets; i++) {

            const assetID = `${this.workerIndex}_${i}`;

            console.log(`Deleting asset: ${assetID}`);

            await this.sutAdapter.sendRequests({
                contractId: this.roundArguments.contractId,
                contractFunction: 'DeleteAsset',
                invokerIdentity: 'User1',
                contractArguments: [assetID],
                readOnly: false
            });
        }
    }
}

// Caliper uses this factory to create workload instances
function createWorkloadModule() {
    return new ReadAssetWorkload();
}

module.exports.createWorkloadModule = createWorkloadModule;
